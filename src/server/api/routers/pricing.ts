import { TRPCError } from "@trpc/server";
import { and, desc, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import { pricingRule } from "@/server/db/schema";

export const pricingRouter = createTRPCRouter({
	// ── Owner: get all pricing rules ──
	getMyRules: protectedProcedure.query(async ({ ctx }) => {
		return ctx.db.query.pricingRule.findMany({
			where: eq(pricingRule.ownerId, ctx.session.user.id),
			orderBy: [desc(pricingRule.createdAt)],
			with: { property: { columns: { name: true } } },
		});
	}),

	// ── Owner: create pricing rule ──
	create: protectedProcedure
		.input(
			z.object({
				propertyId: z.string(),
				label: z.string().min(1),
				discountPercent: z.number().min(0).max(100).optional(),
				discountFlat: z.number().positive().optional(),
				peakPriceMultiplier: z.number().positive().optional(),
				validFrom: z.date().optional(),
				validTo: z.date().optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			// ts-expect-error — additionalFields
			if ((ctx.session.user.role as string) !== "owner") {
				throw new TRPCError({ code: "FORBIDDEN" });
			}
			await ctx.db.insert(pricingRule).values({
				id: nanoid(),
				propertyId: input.propertyId,
				ownerId: ctx.session.user.id,
				label: input.label,
				discountPercent: input.discountPercent?.toFixed(2) ?? null,
				discountFlat: input.discountFlat?.toFixed(2) ?? null,
				peakPriceMultiplier: input.peakPriceMultiplier?.toFixed(2) ?? null,
				validFrom: input.validFrom ?? null,
				validTo: input.validTo ?? null,
			});
		}),

	// ── Owner: update pricing rule ──
	update: protectedProcedure
		.input(
			z.object({
				id: z.string(),
				label: z.string().optional(),
				discountPercent: z.number().min(0).max(100).optional(),
				discountFlat: z.number().positive().optional(),
				peakPriceMultiplier: z.number().positive().optional(),
				validFrom: z.date().optional(),
				validTo: z.date().optional(),
				isActive: z.boolean().optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const existing = await ctx.db.query.pricingRule.findFirst({
				where: and(
					eq(pricingRule.id, input.id),
					eq(pricingRule.ownerId, ctx.session.user.id),
				),
			});
			if (!existing) throw new TRPCError({ code: "NOT_FOUND" });
			await ctx.db
				.update(pricingRule)
				.set({
					label: input.label ?? existing.label,
					discountPercent:
						input.discountPercent?.toFixed(2) ?? existing.discountPercent,
					discountFlat: input.discountFlat?.toFixed(2) ?? existing.discountFlat,
					peakPriceMultiplier:
						input.peakPriceMultiplier?.toFixed(2) ??
						existing.peakPriceMultiplier,
					validFrom: input.validFrom ?? existing.validFrom,
					validTo: input.validTo ?? existing.validTo,
					isActive: input.isActive ?? existing.isActive,
					updatedAt: new Date(),
				})
				.where(eq(pricingRule.id, input.id));
		}),

	// ── Owner: delete pricing rule ──
	delete: protectedProcedure
		.input(z.object({ id: z.string() }))
		.mutation(async ({ ctx, input }) => {
			const existing = await ctx.db.query.pricingRule.findFirst({
				where: and(
					eq(pricingRule.id, input.id),
					eq(pricingRule.ownerId, ctx.session.user.id),
				),
			});
			if (!existing) throw new TRPCError({ code: "NOT_FOUND" });
			await ctx.db.delete(pricingRule).where(eq(pricingRule.id, input.id));
		}),
});
