import { TRPCError } from "@trpc/server";
import { and, desc, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import {
	booking,
	notification,
	parkingSlot,
	payment,
} from "@/server/db/schema";

export const bookingRouter = createTRPCRouter({
	// ── Customer: get my bookings ──
	getMyBookings: protectedProcedure
		.input(z.object({ status: z.string().optional() }).optional())
		.query(async ({ ctx, input }) => {
			const bookings = await ctx.db.query.booking.findMany({
				where: eq(booking.customerId, ctx.session.user.id),
				orderBy: [desc(booking.createdAt)],
				with: {
					slot: { columns: { slotNumber: true, slotType: true } },
					property: { columns: { name: true, address: true, city: true } },
					vehicle: { columns: { registrationNumber: true, vehicleType: true } },
					payment: true,
				},
			});
			if (input?.status)
				return bookings.filter((b) => b.status === input.status);
			return bookings;
		}),

	// ── Customer / Owner: get booking by id ──
	getById: protectedProcedure
		.input(z.object({ id: z.string() }))
		.query(async ({ ctx, input }) => {
			const bk = await ctx.db.query.booking.findFirst({
				where: eq(booking.id, input.id),
				with: {
					slot: true,
					property: true,
					vehicle: true,
					payment: true,
					customer: { columns: { name: true, email: true, phone: true } },
				},
			});
			if (!bk) throw new TRPCError({ code: "NOT_FOUND" });
			return bk;
		}),

	// ── Owner: get all bookings for my properties ──
	getOwnerBookings: protectedProcedure
		.input(z.object({ status: z.string().optional() }).optional())
		.query(async ({ ctx, input }) => {
			const bookings = await ctx.db.query.booking.findMany({
				where: eq(booking.ownerId, ctx.session.user.id),
				orderBy: [desc(booking.createdAt)],
				with: {
					slot: { columns: { slotNumber: true, slotType: true } },
					property: { columns: { name: true, city: true } },
					customer: { columns: { name: true, email: true, phone: true } },
					payment: true,
				},
			});
			if (input?.status)
				return bookings.filter((b) => b.status === input.status);
			return bookings;
		}),

	// ── Customer: create booking ──
	create: protectedProcedure
		.input(
			z.object({
				slotId: z.string(),
				vehicleId: z.string().optional(),
				checkIn: z.date(),
				checkOut: z.date(),
				notes: z.string().optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			// ts-expect-error — additionalFields
			if ((ctx.session.user.role as string) !== "customer") {
				throw new TRPCError({ code: "FORBIDDEN" });
			}
			if (input.checkOut <= input.checkIn) {
				throw new TRPCError({
					code: "BAD_REQUEST",
					message: "Check-out must be after check-in",
				});
			}

			const slot = await ctx.db.query.parkingSlot.findFirst({
				where: eq(parkingSlot.id, input.slotId),
				with: { property: true },
			});
			if (!slot) throw new TRPCError({ code: "NOT_FOUND" });
			if (slot.status !== "available") {
				throw new TRPCError({
					code: "BAD_REQUEST",
					message: "Slot is not available",
				});
			}

			const totalHours =
				(input.checkOut.getTime() - input.checkIn.getTime()) / (1000 * 60 * 60);
			const baseAmount = totalHours * Number(slot.pricePerHour);
			const bookingRef = `BK-${Date.now()}`;
			const bookingId = nanoid();

			await ctx.db.insert(booking).values({
				id: bookingId,
				bookingRef,
				customerId: ctx.session.user.id,
				slotId: input.slotId,
				propertyId: slot.propertyId,
				ownerId: slot.ownerId,
				vehicleId: input.vehicleId ?? null,
				checkIn: input.checkIn,
				checkOut: input.checkOut,
				totalHours: totalHours.toFixed(2),
				baseAmount: baseAmount.toFixed(2),
				totalAmount: baseAmount.toFixed(2),
				notes: input.notes ?? null,
			});

			// Mark slot as booked
			await ctx.db
				.update(parkingSlot)
				.set({ status: "booked", updatedAt: new Date() })
				.where(eq(parkingSlot.id, input.slotId));

			// Notify owner
			await ctx.db.insert(notification).values({
				id: nanoid(),
				userId: slot.ownerId,
				type: "booking",
				title: "New Booking",
				message: `New booking ${bookingRef} for slot ${slot.slotNumber} at ${slot.property.name}.`,
				entityId: bookingId,
			});

			// Notify customer
			await ctx.db.insert(notification).values({
				id: nanoid(),
				userId: ctx.session.user.id,
				type: "booking",
				title: "Booking Confirmed",
				message: `Your booking ${bookingRef} for slot ${slot.slotNumber} is confirmed.`,
				entityId: bookingId,
			});

			return { bookingId, bookingRef, totalAmount: baseAmount.toFixed(2) };
		}),

	// ── Owner: confirm booking ──
	confirm: protectedProcedure
		.input(z.object({ id: z.string() }))
		.mutation(async ({ ctx, input }) => {
			const bk = await ctx.db.query.booking.findFirst({
				where: and(
					eq(booking.id, input.id),
					eq(booking.ownerId, ctx.session.user.id),
				),
			});
			if (!bk) throw new TRPCError({ code: "NOT_FOUND" });
			await ctx.db
				.update(booking)
				.set({ status: "confirmed", updatedAt: new Date() })
				.where(eq(booking.id, input.id));

			await ctx.db.insert(notification).values({
				id: nanoid(),
				userId: bk.customerId,
				type: "booking",
				title: "Booking Confirmed",
				message: `Your booking ${bk.bookingRef} has been confirmed by the owner.`,
				entityId: bk.id,
			});
		}),

	// ── Customer / Owner: cancel booking ──
	cancel: protectedProcedure
		.input(z.object({ id: z.string() }))
		.mutation(async ({ ctx, input }) => {
			const bk = await ctx.db.query.booking.findFirst({
				where: eq(booking.id, input.id),
				with: { slot: true },
			});
			if (!bk) throw new TRPCError({ code: "NOT_FOUND" });

			const userId = ctx.session.user.id;
			const isOwner = bk.ownerId === userId;
			const isCustomer = bk.customerId === userId;
			if (!isOwner && !isCustomer) throw new TRPCError({ code: "FORBIDDEN" });

			if (!["pending", "confirmed"].includes(bk.status)) {
				throw new TRPCError({
					code: "BAD_REQUEST",
					message: "Only pending or confirmed bookings can be cancelled",
				});
			}

			await ctx.db
				.update(booking)
				.set({ status: "cancelled", updatedAt: new Date() })
				.where(eq(booking.id, input.id));

			// Free the slot
			await ctx.db
				.update(parkingSlot)
				.set({ status: "available", updatedAt: new Date() })
				.where(eq(parkingSlot.id, bk.slotId));

			// Notify the other party
			const notifyUserId = isOwner ? bk.customerId : bk.ownerId;
			await ctx.db.insert(notification).values({
				id: nanoid(),
				userId: notifyUserId,
				type: "booking",
				title: "Booking Cancelled",
				message: `Booking ${bk.bookingRef} has been cancelled.`,
				entityId: bk.id,
			});
		}),

	// ── Owner: modify booking timing ──
	modifyTiming: protectedProcedure
		.input(
			z.object({
				id: z.string(),
				checkIn: z.date(),
				checkOut: z.date(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			if (input.checkOut <= input.checkIn) {
				throw new TRPCError({
					code: "BAD_REQUEST",
					message: "Check-out must be after check-in",
				});
			}
			const bk = await ctx.db.query.booking.findFirst({
				where: and(
					eq(booking.id, input.id),
					eq(booking.ownerId, ctx.session.user.id),
				),
				with: { slot: true },
			});
			if (!bk) throw new TRPCError({ code: "NOT_FOUND" });

			const totalHours =
				(input.checkOut.getTime() - input.checkIn.getTime()) / (1000 * 60 * 60);
			const baseAmount = totalHours * Number(bk.slot.pricePerHour);

			await ctx.db
				.update(booking)
				.set({
					checkIn: input.checkIn,
					checkOut: input.checkOut,
					totalHours: totalHours.toFixed(2),
					baseAmount: baseAmount.toFixed(2),
					totalAmount: baseAmount.toFixed(2),
					updatedAt: new Date(),
				})
				.where(eq(booking.id, input.id));

			await ctx.db.insert(notification).values({
				id: nanoid(),
				userId: bk.customerId,
				type: "booking",
				title: "Booking Modified",
				message: `Your booking ${bk.bookingRef} timing has been updated by the owner.`,
				entityId: bk.id,
			});
		}),

	// ── Owner: apply overstay penalty ──
	applyPenalty: protectedProcedure
		.input(z.object({ id: z.string(), penaltyAmount: z.number().positive() }))
		.mutation(async ({ ctx, input }) => {
			const bk = await ctx.db.query.booking.findFirst({
				where: and(
					eq(booking.id, input.id),
					eq(booking.ownerId, ctx.session.user.id),
				),
			});
			if (!bk) throw new TRPCError({ code: "NOT_FOUND" });

			const newTotal =
				Number(bk.baseAmount) +
				Number(bk.discountAmount ?? 0) +
				input.penaltyAmount;

			await ctx.db
				.update(booking)
				.set({
					penaltyAmount: input.penaltyAmount.toFixed(2),
					totalAmount: newTotal.toFixed(2),
					status: "overstay",
					updatedAt: new Date(),
				})
				.where(eq(booking.id, input.id));

			await ctx.db.insert(notification).values({
				id: nanoid(),
				userId: bk.customerId,
				type: "payment",
				title: "Overstay Charge Applied",
				message: `An overstay penalty of ₹${input.penaltyAmount} has been added to booking ${bk.bookingRef}.`,
				entityId: bk.id,
			});
		}),

	// ── Customer: complete booking (check-out) ──
	complete: protectedProcedure
		.input(z.object({ id: z.string() }))
		.mutation(async ({ ctx, input }) => {
			const bk = await ctx.db.query.booking.findFirst({
				where: and(
					eq(booking.id, input.id),
					eq(booking.customerId, ctx.session.user.id),
				),
			});
			if (!bk) throw new TRPCError({ code: "NOT_FOUND" });

			await ctx.db
				.update(booking)
				.set({
					status: "completed",
					actualCheckOut: new Date(),
					updatedAt: new Date(),
				})
				.where(eq(booking.id, input.id));

			await ctx.db
				.update(parkingSlot)
				.set({ status: "available", updatedAt: new Date() })
				.where(eq(parkingSlot.id, bk.slotId));

			// Check if there's a payment, if not create pending one
			const existingPayment = await ctx.db.query.payment.findFirst({
				where: eq(payment.bookingId, bk.id),
			});
			if (!existingPayment) {
				await ctx.db.insert(payment).values({
					id: nanoid(),
					bookingId: bk.id,
					customerId: bk.customerId,
					ownerId: bk.ownerId,
					transactionRef: `TXN-${Date.now()}`,
					amount: bk.totalAmount,
					method: "upi",
					status: "pending",
				});
			}
		}),
});
