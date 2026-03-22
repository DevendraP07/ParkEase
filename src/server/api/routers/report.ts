import { and, eq, gte, lte } from "drizzle-orm";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import { booking, payment } from "@/server/db/schema";

export const reportRouter = createTRPCRouter({
	// ── Owner: revenue summary ──
	getRevenueSummary: protectedProcedure
		.input(
			z
				.object({
					from: z.date().optional(),
					to: z.date().optional(),
				})
				.optional(),
		)
		.query(async ({ ctx, input }) => {
			const conditions = [eq(payment.ownerId, ctx.session.user.id)];
			if (input?.from) conditions.push(gte(payment.createdAt, input.from));
			if (input?.to) conditions.push(lte(payment.createdAt, input.to));

			const payments = await ctx.db.query.payment.findMany({
				where: and(...conditions),
				with: {
					booking: {
						with: { property: { columns: { name: true } } },
					},
				},
			});

			const totalRevenue = payments
				.filter((p) => p.status === "confirmed")
				.reduce((sum, p) => sum + Number(p.amount), 0);

			const refunded = payments
				.filter((p) => p.status === "refunded")
				.reduce((sum, p) => sum + Number(p.amount), 0);

			const pending = payments
				.filter((p) => p.status === "pending")
				.reduce((sum, p) => sum + Number(p.amount), 0);

			return { totalRevenue, refunded, pending, payments };
		}),

	// ── Owner: booking stats ──
	getBookingStats: protectedProcedure
		.input(
			z
				.object({
					from: z.date().optional(),
					to: z.date().optional(),
				})
				.optional(),
		)
		.query(async ({ ctx, input }) => {
			const conditions = [eq(booking.ownerId, ctx.session.user.id)];
			if (input?.from) conditions.push(gte(booking.createdAt, input.from));
			if (input?.to) conditions.push(lte(booking.createdAt, input.to));

			const bookings = await ctx.db.query.booking.findMany({
				where: and(...conditions),
				with: {
					property: { columns: { name: true } },
					slot: { columns: { slotNumber: true, slotType: true } },
				},
			});

			const total = bookings.length;
			const confirmed = bookings.filter((b) => b.status === "confirmed").length;
			const cancelled = bookings.filter((b) => b.status === "cancelled").length;
			const completed = bookings.filter((b) => b.status === "completed").length;
			const pending = bookings.filter((b) => b.status === "pending").length;

			// Group by day for chart
			const byDay: Record<string, number> = {};
			for (const bk of bookings) {
				const day = bk.createdAt.toISOString().split("T")[0] ?? "";
				byDay[day] = (byDay[day] ?? 0) + 1;
			}

			return {
				total,
				confirmed,
				cancelled,
				completed,
				pending,
				byDay,
				bookings,
			};
		}),

	// ── Owner: occupancy by property ──
	getOccupancy: protectedProcedure.query(async ({ ctx }) => {
		const bookings = await ctx.db.query.booking.findMany({
			where: eq(booking.ownerId, ctx.session.user.id),
			with: { property: { columns: { name: true, totalSlots: true } } },
		});

		const byProperty: Record<
			string,
			{ name: string; total: number; booked: number }
		> = {};
		for (const bk of bookings) {
			const key = bk.propertyId;
			if (!byProperty[key]) {
				byProperty[key] = {
					name: bk.property.name,
					total: bk.property.totalSlots,
					booked: 0,
				};
			}
			if (["confirmed", "completed"].includes(bk.status)) {
				byProperty[key]!.booked += 1;
			}
		}
		return Object.values(byProperty);
	}),
});
