import { TRPCError } from "@trpc/server";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import { user, vehicle } from "@/server/db/schema";

export const profileRouter = createTRPCRouter({
	getMe: protectedProcedure.query(async ({ ctx }) => {
		return ctx.db.query.user.findFirst({
			where: eq(user.id, ctx.session.user.id),
			columns: {
				id: true,
				name: true,
				email: true,
				image: true,
				phone: true,
				vehicleType: true,
				registrationNumber: true,
				parkingPropertyName: true,
				role: true,
				createdAt: true,
			},
		});
	}),

	update: protectedProcedure
		.input(
			z.object({
				name: z.string().min(1).optional(),
				phone: z.string().optional(),
				parkingPropertyName: z.string().optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			await ctx.db
				.update(user)
				.set({
					name: input.name,
					phone: input.phone ?? null,
					parkingPropertyName: input.parkingPropertyName ?? null,
					updatedAt: new Date(),
				})
				.where(eq(user.id, ctx.session.user.id));
		}),

	deleteAccount: protectedProcedure.mutation(async ({ ctx }) => {
		await ctx.db
			.update(user)
			.set({ deletedAt: new Date(), updatedAt: new Date() })
			.where(eq(user.id, ctx.session.user.id));
	}),

	// ── Vehicles (customer only) ──
	getVehicles: protectedProcedure.query(async ({ ctx }) => {
		return ctx.db.query.vehicle.findMany({
			where: eq(vehicle.customerId, ctx.session.user.id),
			orderBy: (v, { desc }) => [desc(v.createdAt)],
		});
	}),

	addVehicle: protectedProcedure
		.input(
			z.object({
				vehicleType: z.enum(["two_wheeler", "four_wheeler", "heavy_vehicle"]),
				registrationNumber: z.string().min(1),
				label: z.string().optional(),
				isPrimary: z.boolean().optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			// ts-expect-error — additionalFields
			if ((ctx.session.user.role as string) !== "customer") {
				throw new TRPCError({ code: "FORBIDDEN" });
			}
			const vehicleId = nanoid();
			if (input.isPrimary) {
				await ctx.db
					.update(vehicle)
					.set({ isPrimary: false, updatedAt: new Date() })
					.where(eq(vehicle.customerId, ctx.session.user.id));
			}
			await ctx.db.insert(vehicle).values({
				id: vehicleId,
				customerId: ctx.session.user.id,
				vehicleType: input.vehicleType,
				registrationNumber: input.registrationNumber,
				label: input.label ?? null,
				isPrimary: input.isPrimary ?? false,
			});
		}),

	updateVehicle: protectedProcedure
		.input(
			z.object({
				id: z.string(),
				vehicleType: z
					.enum(["two_wheeler", "four_wheeler", "heavy_vehicle"])
					.optional(),
				registrationNumber: z.string().min(1).optional(),
				label: z.string().optional(),
				isPrimary: z.boolean().optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const existing = await ctx.db.query.vehicle.findFirst({
				where: eq(vehicle.id, input.id),
			});
			if (!existing || existing.customerId !== ctx.session.user.id) {
				throw new TRPCError({ code: "NOT_FOUND" });
			}
			if (input.isPrimary) {
				await ctx.db
					.update(vehicle)
					.set({ isPrimary: false, updatedAt: new Date() })
					.where(eq(vehicle.customerId, ctx.session.user.id));
			}
			await ctx.db
				.update(vehicle)
				.set({
					vehicleType: input.vehicleType ?? existing.vehicleType,
					registrationNumber:
						input.registrationNumber ?? existing.registrationNumber,
					label: input.label ?? existing.label,
					isPrimary: input.isPrimary ?? existing.isPrimary,
					updatedAt: new Date(),
				})
				.where(eq(vehicle.id, input.id));
		}),

	deleteVehicle: protectedProcedure
		.input(z.object({ id: z.string() }))
		.mutation(async ({ ctx, input }) => {
			const existing = await ctx.db.query.vehicle.findFirst({
				where: eq(vehicle.id, input.id),
			});
			if (!existing || existing.customerId !== ctx.session.user.id) {
				throw new TRPCError({ code: "NOT_FOUND" });
			}
			await ctx.db.delete(vehicle).where(eq(vehicle.id, input.id));
		}),
});
