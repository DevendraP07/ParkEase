import { TRPCError } from "@trpc/server";
import { desc, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import { booking, notification, user } from "@/server/db/schema";

export const customerRouter = createTRPCRouter({
	// ── Owner: get all customers who booked my slots ──
	getMyCustomers: protectedProcedure.query(async ({ ctx }) => {
		const bookings = await ctx.db.query.booking.findMany({
			where: eq(booking.ownerId, ctx.session.user.id),
			with: {
				customer: {
					columns: {
						id: true,
						name: true,
						email: true,
						phone: true,
						vehicleType: true,
						registrationNumber: true,
						createdAt: true,
					},
				},
				property: { columns: { name: true } },
			},
			orderBy: [desc(booking.createdAt)],
		});

		// Deduplicate customers
		const seen = new Set<string>();
		const customers: {
			id: string;
			name: string;
			email: string;
			phone: string | null;
			vehicleType: string | null;
			registrationNumber: string | null;
			totalBookings: number;
			lastBooking: Date;
		}[] = [];

		for (const bk of bookings) {
			const c = bk.customer;
			if (!seen.has(c.id)) {
				seen.add(c.id);
				const customerBookings = bookings.filter((b) => b.customerId === c.id);
				customers.push({
					id: c.id,
					name: c.name,
					email: c.email,
					phone: c.phone,
					vehicleType: c.vehicleType,
					registrationNumber: c.registrationNumber,
					totalBookings: customerBookings.length,
					lastBooking: customerBookings[0]?.createdAt ?? c.createdAt,
				});
			}
		}
		return customers;
	}),

	// ── Owner: block customer (notify admin) ──
	blockCustomer: protectedProcedure
		.input(z.object({ customerId: z.string(), reason: z.string().min(1) }))
		.mutation(async ({ ctx, input }) => {
			const customer = await ctx.db.query.user.findFirst({
				where: eq(user.id, input.customerId),
				columns: { id: true, name: true },
			});
			if (!customer) throw new TRPCError({ code: "NOT_FOUND" });

			// Notify customer
			await ctx.db.insert(notification).values({
				id: nanoid(),
				userId: input.customerId,
				type: "system",
				title: "Account Flagged",
				message: `Your account has been flagged by a parking owner. Reason: ${input.reason}`,
				entityId: ctx.session.user.id,
			});
		}),
});
