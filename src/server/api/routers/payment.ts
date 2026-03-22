import { TRPCError } from "@trpc/server";
import { and, desc, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import { booking, notification, payment } from "@/server/db/schema";

export const paymentRouter = createTRPCRouter({
	// ── Customer: get my payments ──
	getMyPayments: protectedProcedure.query(async ({ ctx }) => {
		return ctx.db.query.payment.findMany({
			where: eq(payment.customerId, ctx.session.user.id),
			orderBy: [desc(payment.createdAt)],
			with: {
				booking: {
					with: {
						property: { columns: { name: true, city: true } },
						slot: { columns: { slotNumber: true } },
					},
				},
			},
		});
	}),

	// ── Owner: get payments received ──
	getOwnerPayments: protectedProcedure.query(async ({ ctx }) => {
		return ctx.db.query.payment.findMany({
			where: eq(payment.ownerId, ctx.session.user.id),
			orderBy: [desc(payment.createdAt)],
			with: {
				booking: {
					with: {
						property: { columns: { name: true } },
						slot: { columns: { slotNumber: true } },
					},
				},
				customer: { columns: { name: true, email: true } },
			},
		});
	}),

	// ── Customer: make payment ──
	makePayment: protectedProcedure
		.input(
			z.object({
				bookingId: z.string(),
				method: z.enum(["upi", "credit_card", "debit_card", "wallet", "other"]),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const bk = await ctx.db.query.booking.findFirst({
				where: and(
					eq(booking.id, input.bookingId),
					eq(booking.customerId, ctx.session.user.id),
				),
			});
			if (!bk) throw new TRPCError({ code: "NOT_FOUND" });

			const existingPayment = await ctx.db.query.payment.findFirst({
				where: and(
					eq(payment.bookingId, input.bookingId),
					eq(payment.status, "confirmed"),
				),
			});
			if (existingPayment) {
				throw new TRPCError({
					code: "BAD_REQUEST",
					message: "Payment already confirmed for this booking",
				});
			}

			const transactionRef = `TXN-${Date.now()}`;
			const paymentId = nanoid();

			await ctx.db.insert(payment).values({
				id: paymentId,
				bookingId: bk.id,
				customerId: ctx.session.user.id,
				ownerId: bk.ownerId,
				transactionRef,
				amount: bk.totalAmount,
				method: input.method,
				status: "confirmed",
				paidAt: new Date(),
			});

			// Update booking to confirmed
			await ctx.db
				.update(booking)
				.set({ status: "confirmed", updatedAt: new Date() })
				.where(eq(booking.id, bk.id));

			// Notify customer
			await ctx.db.insert(notification).values({
				id: nanoid(),
				userId: ctx.session.user.id,
				type: "payment",
				title: "Payment Successful",
				message: `Payment of ₹${bk.totalAmount} for booking ${bk.bookingRef} confirmed.`,
				entityId: paymentId,
			});

			// Notify owner
			await ctx.db.insert(notification).values({
				id: nanoid(),
				userId: bk.ownerId,
				type: "payment",
				title: "Payment Received",
				message: `Payment of ₹${bk.totalAmount} received for booking ${bk.bookingRef}.`,
				entityId: paymentId,
			});

			return { transactionRef };
		}),

	// ── Owner: process refund ──
	processRefund: protectedProcedure
		.input(z.object({ paymentId: z.string(), remarks: z.string().optional() }))
		.mutation(async ({ ctx, input }) => {
			const pay = await ctx.db.query.payment.findFirst({
				where: and(
					eq(payment.id, input.paymentId),
					eq(payment.ownerId, ctx.session.user.id),
				),
				with: { booking: true },
			});
			if (!pay) throw new TRPCError({ code: "NOT_FOUND" });
			if (pay.status !== "confirmed") {
				throw new TRPCError({
					code: "BAD_REQUEST",
					message: "Only confirmed payments can be refunded",
				});
			}

			await ctx.db
				.update(payment)
				.set({
					status: "refunded",
					refundedAt: new Date(),
					remarks: input.remarks ?? null,
					updatedAt: new Date(),
				})
				.where(eq(payment.id, input.paymentId));

			await ctx.db.insert(notification).values({
				id: nanoid(),
				userId: pay.customerId,
				type: "payment",
				title: "Refund Processed",
				message: `Your refund of ₹${pay.amount} for booking ${pay.booking.bookingRef} has been processed.`,
				entityId: input.paymentId,
			});
		}),
});
