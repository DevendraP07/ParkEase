"use client";
import {
	BellIcon,
	CalendarIcon,
	CarIcon,
	MapPinIcon,
	WalletIcon,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

const BOOKING_STATUS_COLORS: Record<string, string> = {
	pending: "bg-yellow-50 text-yellow-700",
	confirmed: "bg-blue-50 text-blue-700",
	completed: "bg-green-50 text-green-700",
	cancelled: "bg-gray-50 text-gray-600",
	overstay: "bg-red-50 text-red-600",
};

export default function CustomerDashboard() {
	const { data: bookings, isLoading: bLoading } =
		api.booking.getMyBookings.useQuery();
	const { data: payments, isLoading: pLoading } =
		api.payment.getMyPayments.useQuery();
	const { data: notifications } = api.notification.getUnreadCount.useQuery();

	const activeBookings =
		bookings?.filter((b) => ["pending", "confirmed"].includes(b.status)) ?? [];
	const completedBookings =
		bookings?.filter((b) => b.status === "completed").length ?? 0;
	const pendingPayments =
		payments?.filter((p) => p.status === "pending").length ?? 0;
	const unreadCount = notifications?.count ?? 0;

	const recentBookings = bookings?.slice(0, 5) ?? [];

	const stats = [
		{
			title: "Active Bookings",
			value: activeBookings.length,
			icon: CarIcon,
			href: "/Customer/bookings",
			color: "text-blue-600",
			bg: "bg-blue-50",
			loading: bLoading,
		},
		{
			title: "Completed",
			value: completedBookings,
			icon: CalendarIcon,
			href: "/Customer/history",
			color: "text-green-600",
			bg: "bg-green-50",
			loading: bLoading,
		},
		{
			title: "Pending Payments",
			value: pendingPayments,
			icon: WalletIcon,
			href: "/Customer/payments",
			color: "text-amber-600",
			bg: "bg-amber-50",
			loading: pLoading,
		},
		{
			title: "Notifications",
			value: unreadCount,
			icon: BellIcon,
			href: "/Customer/notifications",
			color: "text-[#1a3c5e]",
			bg: "bg-[#1a3c5e]/10",
			loading: false,
		},
	];

	return (
		<div className="w-full space-y-6">
			<div>
				<h1 className="font-bold text-3xl text-[#1a3c5e]">Dashboard</h1>
				<p className="mt-1 text-muted-foreground text-sm">
					Your parking overview
				</p>
			</div>

			{/* STATS */}
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
				{stats.map((stat) => (
					<Link href={stat.href} key={stat.title}>
						<Card className="cursor-pointer border-black/[0.07] bg-white transition hover:-translate-y-0.5 hover:shadow-md">
							<CardContent className="p-5">
								<div className="flex items-center justify-between">
									<div>
										<p className="text-muted-foreground text-sm">
											{stat.title}
										</p>
										{stat.loading ? (
											<Skeleton className="mt-1 h-8 w-16" />
										) : (
											<p className="mt-1 font-bold text-3xl text-[#1a1a2e]">
												{stat.value}
											</p>
										)}
									</div>
									<div
										className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.bg}`}
									>
										<stat.icon className={`h-6 w-6 ${stat.color}`} />
									</div>
								</div>
							</CardContent>
						</Card>
					</Link>
				))}
			</div>

			{/* ACTIVE BOOKING HIGHLIGHT */}
			{activeBookings.length > 0 && (
				<Card className="border-[#1a3c5e]/20 bg-[#1a3c5e] text-white">
					<CardContent className="p-5">
						<div className="flex flex-wrap items-center justify-between gap-4">
							<div className="flex items-center gap-3">
								<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
									<MapPinIcon className="h-5 w-5 text-white" />
								</div>
								<div>
									<p className="font-medium text-white/70 text-xs">
										Active Booking
									</p>
									<p className="font-bold text-base">
										{activeBookings[0]?.property.name}
									</p>
									<p className="text-white/70 text-xs">
										Slot {activeBookings[0]?.slot.slotNumber} ·{" "}
										{activeBookings[0]?.checkIn
											? new Date(activeBookings[0].checkIn).toLocaleString(
													"en-IN",
													{
														dateStyle: "medium",
														timeStyle: "short",
													},
												)
											: ""}
									</p>
								</div>
							</div>
							<Link
								className="rounded-lg bg-white/10 px-4 py-2 font-medium text-sm text-white transition hover:bg-white/20"
								href={`/Customer/bookings/${activeBookings[0]?.id}`}
							>
								View details →
							</Link>
						</div>
					</CardContent>
				</Card>
			)}

			{/* RECENT BOOKINGS */}
			<Card className="border-black/[0.07] bg-white">
				<CardHeader className="pb-3">
					<div className="flex items-center justify-between">
						<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
							<CalendarIcon className="h-4 w-4" /> Recent Bookings
						</CardTitle>
						<Link
							className="font-medium text-[#1a3c5e] text-xs hover:underline"
							href="/Customer/bookings"
						>
							View all
						</Link>
					</div>
				</CardHeader>
				<CardContent>
					{bLoading ? (
						<div className="space-y-3">
							{[1, 2, 3].map((i) => (
								<Skeleton className="h-14 rounded-lg" key={i} />
							))}
						</div>
					) : recentBookings.length === 0 ? (
						<div className="py-10 text-center">
							<MapPinIcon className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
							<p className="text-muted-foreground text-sm">No bookings yet</p>
							<Link
								className="mt-2 inline-block font-medium text-[#1a3c5e] text-sm hover:underline"
								href="/Customer/slots"
							>
								Find a parking slot →
							</Link>
						</div>
					) : (
						<div className="space-y-2">
							{recentBookings.map((bk) => (
								<Link href={`/Customer/bookings/${bk.id}`} key={bk.id}>
									<div className="flex items-center justify-between rounded-lg border border-black/[0.05] bg-[#f0f4f8] px-4 py-3 transition hover:bg-[#e8eef4]">
										<div>
											<p className="font-medium text-[#1a1a2e] text-sm">
												{bk.property.name}
											</p>
											<p className="text-muted-foreground text-xs">
												Slot {bk.slot.slotNumber} · {bk.bookingRef}
											</p>
										</div>
										<div className="flex items-center gap-3">
											<p className="font-semibold text-[#1a1a2e] text-sm">
												₹{Number(bk.totalAmount).toLocaleString()}
											</p>
											<Badge
												className={`border-0 capitalize ${BOOKING_STATUS_COLORS[bk.status] ?? ""}`}
											>
												{bk.status}
											</Badge>
										</div>
									</div>
								</Link>
							))}
						</div>
					)}
				</CardContent>
			</Card>
		</div>
	);
}
