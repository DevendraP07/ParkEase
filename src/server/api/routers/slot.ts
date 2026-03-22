import { TRPCError } from "@trpc/server";
import { and, desc, eq, isNull } from "drizzle-orm";
import { nanoid } from "nanoid";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import { notification, parkingProperty, parkingSlot } from "@/server/db/schema";

export const slotRouter = createTRPCRouter({
	// ── Customer: search properties ──
	searchProperties: protectedProcedure
		.input(
			z
				.object({
					city: z.string().optional(),
					area: z.string().optional(),
					vehicleType: z
						.enum(["two_wheeler", "four_wheeler", "heavy_vehicle"])
						.optional(),
				})
				.optional(),
		)
		.query(async ({ ctx, input }) => {
			const properties = await ctx.db.query.parkingProperty.findMany({
				where: and(
					eq(parkingProperty.isActive, true),
					isNull(parkingProperty.deletedAt),
				),
				with: { slots: true },
				orderBy: [desc(parkingProperty.createdAt)],
			});

			let result = properties;
			if (input?.city) {
				result = result.filter((p) =>
					p.city.toLowerCase().includes(input.city?.toLowerCase()),
				);
			}
			if (input?.area) {
				result = result.filter((p) =>
					p.area?.toLowerCase().includes(input.area?.toLowerCase()),
				);
			}
			return result;
		}),

	// ── Customer: get available slots for a property ──
	getAvailableSlots: protectedProcedure
		.input(z.object({ propertyId: z.string() }))
		.query(async ({ ctx, input }) => {
			return ctx.db.query.parkingSlot.findMany({
				where: and(
					eq(parkingSlot.propertyId, input.propertyId),
					eq(parkingSlot.status, "available"),
					isNull(parkingSlot.deletedAt),
				),
				with: {
					property: { columns: { name: true, address: true, city: true } },
				},
				orderBy: [desc(parkingSlot.createdAt)],
			});
		}),

	// ── Owner: get all properties ──
	getMyProperties: protectedProcedure.query(async ({ ctx }) => {
		return ctx.db.query.parkingProperty.findMany({
			where: and(
				eq(parkingProperty.ownerId, ctx.session.user.id),
				isNull(parkingProperty.deletedAt),
			),
			with: { slots: true },
			orderBy: [desc(parkingProperty.createdAt)],
		});
	}),

	// ── Owner: get property by id ──
	getPropertyById: protectedProcedure
		.input(z.object({ id: z.string() }))
		.query(async ({ ctx, input }) => {
			const property = await ctx.db.query.parkingProperty.findFirst({
				where: and(
					eq(parkingProperty.id, input.id),
					eq(parkingProperty.ownerId, ctx.session.user.id),
				),
				with: { slots: true, pricingRules: true },
			});
			if (!property) throw new TRPCError({ code: "NOT_FOUND" });
			return property;
		}),

	// ── Owner: add property ──
	addProperty: protectedProcedure
		.input(
			z.object({
				name: z.string().min(1),
				address: z.string().min(1),
				city: z.string().min(1),
				area: z.string().optional(),
				landmark: z.string().optional(),
				totalSlots: z.number().int().positive(),
				facilities: z.string().optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			// ts-expect-error — additionalFields
			if ((ctx.session.user.role as string) !== "owner") {
				throw new TRPCError({ code: "FORBIDDEN" });
			}
			await ctx.db.insert(parkingProperty).values({
				id: nanoid(),
				ownerId: ctx.session.user.id,
				name: input.name,
				address: input.address,
				city: input.city,
				area: input.area ?? null,
				landmark: input.landmark ?? null,
				totalSlots: input.totalSlots,
				facilities: input.facilities ?? null,
			});
		}),

	// ── Owner: update property ──
	updateProperty: protectedProcedure
		.input(
			z.object({
				id: z.string(),
				name: z.string().min(1).optional(),
				address: z.string().optional(),
				city: z.string().optional(),
				area: z.string().optional(),
				landmark: z.string().optional(),
				facilities: z.string().optional(),
				isActive: z.boolean().optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const existing = await ctx.db.query.parkingProperty.findFirst({
				where: and(
					eq(parkingProperty.id, input.id),
					eq(parkingProperty.ownerId, ctx.session.user.id),
				),
			});
			if (!existing) throw new TRPCError({ code: "NOT_FOUND" });
			await ctx.db
				.update(parkingProperty)
				.set({
					name: input.name ?? existing.name,
					address: input.address ?? existing.address,
					city: input.city ?? existing.city,
					area: input.area ?? existing.area,
					landmark: input.landmark ?? existing.landmark,
					facilities: input.facilities ?? existing.facilities,
					isActive: input.isActive ?? existing.isActive,
					updatedAt: new Date(),
				})
				.where(eq(parkingProperty.id, input.id));
		}),

	// ── Owner: add slot to property ──
	addSlot: protectedProcedure
		.input(
			z.object({
				propertyId: z.string(),
				slotNumber: z.string().min(1),
				slotType: z.enum(["covered", "uncovered", "reserved"]),
				pricePerHour: z.number().positive(),
				pricePerDay: z.number().positive().optional(),
				isPremium: z.boolean().optional(),
				isHandicapAccessible: z.boolean().optional(),
				vehicleType: z
					.enum(["two_wheeler", "four_wheeler", "heavy_vehicle"])
					.optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const property = await ctx.db.query.parkingProperty.findFirst({
				where: and(
					eq(parkingProperty.id, input.propertyId),
					eq(parkingProperty.ownerId, ctx.session.user.id),
				),
			});
			if (!property) throw new TRPCError({ code: "NOT_FOUND" });
			await ctx.db.insert(parkingSlot).values({
				id: nanoid(),
				propertyId: input.propertyId,
				ownerId: ctx.session.user.id,
				slotNumber: input.slotNumber,
				slotType: input.slotType,
				pricePerHour: input.pricePerHour.toFixed(2),
				pricePerDay: input.pricePerDay?.toFixed(2) ?? null,
				isPremium: input.isPremium ?? false,
				isHandicapAccessible: input.isHandicapAccessible ?? false,
				vehicleType: input.vehicleType ?? null,
			});
		}),

	// ── Owner: update slot ──
	updateSlot: protectedProcedure
		.input(
			z.object({
				id: z.string(),
				slotNumber: z.string().optional(),
				slotType: z.enum(["covered", "uncovered", "reserved"]).optional(),
				status: z
					.enum(["available", "booked", "maintenance", "occupied"])
					.optional(),
				pricePerHour: z.number().positive().optional(),
				pricePerDay: z.number().positive().optional(),
				isPremium: z.boolean().optional(),
				isHandicapAccessible: z.boolean().optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const existing = await ctx.db.query.parkingSlot.findFirst({
				where: and(
					eq(parkingSlot.id, input.id),
					eq(parkingSlot.ownerId, ctx.session.user.id),
				),
			});
			if (!existing) throw new TRPCError({ code: "NOT_FOUND" });

			const prevStatus = existing.status;
			await ctx.db
				.update(parkingSlot)
				.set({
					slotNumber: input.slotNumber ?? existing.slotNumber,
					slotType: input.slotType ?? existing.slotType,
					status: input.status ?? existing.status,
					pricePerHour: input.pricePerHour
						? input.pricePerHour.toFixed(2)
						: existing.pricePerHour,
					pricePerDay: input.pricePerDay
						? input.pricePerDay.toFixed(2)
						: existing.pricePerDay,
					isPremium: input.isPremium ?? existing.isPremium,
					isHandicapAccessible:
						input.isHandicapAccessible ?? existing.isHandicapAccessible,
					updatedAt: new Date(),
				})
				.where(eq(parkingSlot.id, input.id));

			// Notify customers if slot goes into maintenance
			if (input.status === "maintenance" && prevStatus !== "maintenance") {
				const slotWithBookings = await ctx.db.query.parkingSlot.findFirst({
					where: eq(parkingSlot.id, input.id),
					with: { bookings: { with: { customer: { columns: { id: true } } } } },
				});
				const activeBookings = slotWithBookings?.bookings.filter((b) =>
					["pending", "confirmed"].includes(b.status),
				);
				for (const bk of activeBookings ?? []) {
					await ctx.db.insert(notification).values({
						id: nanoid(),
						userId: bk.customerId,
						type: "maintenance",
						title: "Slot Under Maintenance",
						message: `Slot ${existing.slotNumber} has been marked under maintenance. Please contact support.`,
						entityId: bk.id,
					});
				}
			}
		}),

	// ── Owner: delete slot ──
	deleteSlot: protectedProcedure
		.input(z.object({ id: z.string() }))
		.mutation(async ({ ctx, input }) => {
			const existing = await ctx.db.query.parkingSlot.findFirst({
				where: and(
					eq(parkingSlot.id, input.id),
					eq(parkingSlot.ownerId, ctx.session.user.id),
				),
				with: { bookings: true },
			});
			if (!existing) throw new TRPCError({ code: "NOT_FOUND" });

			const hasActive = existing.bookings.some((b) =>
				["pending", "confirmed"].includes(b.status),
			);
			if (hasActive) {
				throw new TRPCError({
					code: "BAD_REQUEST",
					message: "Cannot delete slot with active bookings",
				});
			}
			await ctx.db
				.update(parkingSlot)
				.set({ deletedAt: new Date(), updatedAt: new Date() })
				.where(eq(parkingSlot.id, input.id));
		}),
});
