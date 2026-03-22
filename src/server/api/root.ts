import { bookingRouter } from "@/server/api/routers/booking";
import { customerRouter } from "@/server/api/routers/customer";
import { feedbackRouter } from "@/server/api/routers/feedback";
import { notificationRouter } from "@/server/api/routers/notification";
import { paymentRouter } from "@/server/api/routers/payment";
import { pricingRouter } from "@/server/api/routers/pricing";
import { profileRouter } from "@/server/api/routers/profile";
import { reportRouter } from "@/server/api/routers/report";
import { slotRouter } from "@/server/api/routers/slot";
import { createCallerFactory, createTRPCRouter } from "@/server/api/trpc";

export const appRouter = createTRPCRouter({
	slot: slotRouter,
	booking: bookingRouter,
	payment: paymentRouter,
	notification: notificationRouter,
	feedback: feedbackRouter,
	profile: profileRouter,
	pricing: pricingRouter,
	report: reportRouter,
	customer: customerRouter,
});

export type AppRouter = typeof appRouter;
export const createCaller = createCallerFactory(appRouter);
