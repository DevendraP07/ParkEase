import { TRPCError } from "@trpc/server";
import { desc, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import { feedback, notification } from "@/server/db/schema";

export const feedbackRouter = createTRPCRouter({
	// ── Customer: submit feedback ──
	submit: protectedProcedure
		.input(
			z.object({
				bookingId: z.string().optional(),
				propertyId: z.string().optional(),
				ownerId: z.string().optional(),
				type: z.enum(["rating", "complaint", "issue", "suggestion"]),
				rating: z.number().int().min(1).max(5).optional(),
				message: z.string().max(500).optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			// ts-expect-error — additionalFields
			if ((ctx.session.user.role as string) !== "customer") {
				throw new TRPCError({ code: "FORBIDDEN" });
			}
			if (!input.message && !input.rating) {
				throw new TRPCError({
					code: "BAD_REQUEST",
					message: "Please provide a rating or message",
				});
			}
			const feedbackId = nanoid();
			await ctx.db.insert(feedback).values({
				id: feedbackId,
				customerId: ctx.session.user.id,
				bookingId: input.bookingId ?? null,
				propertyId: input.propertyId ?? null,
				ownerId: input.ownerId ?? null,
				type: input.type,
				rating: input.rating ?? null,
				message: input.message ?? null,
			});

			// Notify owner if linked to a property/owner
			if (input.ownerId) {
				await ctx.db.insert(notification).values({
					id: nanoid(),
					userId: input.ownerId,
					type: "system",
					title: "New Feedback Received",
					message: `A customer submitted ${input.type} feedback for your parking.`,
					entityId: feedbackId,
				});
			}
		}),

	// ── Customer: get my feedback ──
	getMyFeedback: protectedProcedure.query(async ({ ctx }) => {
		return ctx.db.query.feedback.findMany({
			where: eq(feedback.customerId, ctx.session.user.id),
			orderBy: [desc(feedback.createdAt)],
			with: {
				property: { columns: { name: true, city: true } },
				booking: { columns: { bookingRef: true } },
			},
		});
	}),

	// ── Owner: get feedback for my properties ──
	getOwnerFeedback: protectedProcedure.query(async ({ ctx }) => {
		return ctx.db.query.feedback.findMany({
			where: eq(feedback.ownerId, ctx.session.user.id),
			orderBy: [desc(feedback.createdAt)],
			with: {
				customer: { columns: { name: true, email: true } },
				property: { columns: { name: true } },
				booking: { columns: { bookingRef: true } },
			},
		});
	}),

	// ── Owner: mark resolved ──
	markResolved: protectedProcedure
		.input(z.object({ id: z.string() }))
		.mutation(async ({ ctx, input }) => {
			const item = await ctx.db.query.feedback.findFirst({
				where: eq(feedback.id, input.id),
			});
			if (!item || item.ownerId !== ctx.session.user.id) {
				throw new TRPCError({ code: "NOT_FOUND" });
			}
			await ctx.db
				.update(feedback)
				.set({
					isResolved: true,
					resolvedAt: new Date(),
					updatedAt: new Date(),
				})
				.where(eq(feedback.id, input.id));
		}),
});
