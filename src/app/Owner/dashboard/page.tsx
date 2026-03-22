"use client";
import {
	BarChart3Icon,
	BellIcon,
	CalendarIcon,
	ParkingSquareIcon,
	UsersIcon,
	WalletIcon,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

const STATUS_COLORS: Record<string, string> = {
	pending: "bg-yellow-50 text-yellow-700",
	confirmed: "bg-blue-50 text-blue-700",
	completed: "bg-green-50 text-green-700",
	cancelled: "bg-gray-50 text-gray-600",
	overstay: "bg-red-50 text-red-600",
};

export default function OwnerDashboard() {
	const { data: properties, isLoading: propLoading } =
		api.slot.getMyProperties.useQuery();
	const { data: bookings, isLoading: bLoading } =
		api.booking.getOwnerBookings.useQuery();
	const { data: payments, isLoading: pLoading } =
		api.payment.getOwnerPayments.useQuery();
	const { data: notifications } = api.notification.getUnreadCount.useQuery();

	const totalSlots =
		properties?.reduce((sum, p) => sum + (p.slots?.length ?? 0), 0) ?? 0;
	const availableSlots =
		properties?.reduce(
			(sum, p) =>
				sum + (p.slots?.filter((s) => s.status === "available").length ?? 0),
			0,
		) ?? 0;
	const bookedSlots = totalSlots - availableSlots;

	const pendingBookings =
		bookings?.filter((b) => b.status === "pending").length ?? 0;
	const activeBookings =
		bookings?.filter((b) => ["pending", "confirmed"].includes(b.status))
			.length ?? 0;

	const totalRevenue =
		payments
			?.filter((p) => p.status === "confirmed")
			.reduce((sum, p) => sum + Number(p.amount), 0) ?? 0;

	const unreadCount = notifications?.count ?? 0;
	const recentBookings = bookings?.slice(0, 5) ?? [];

	const stats = [
		{
			title: "Total Slots",
			value: totalSlots,
			sub: `${availableSlots} available`,
			icon: ParkingSquareIcon,
			href: "/Owner/slots",
			color: "text-[#1a3c5e]",
			bg: "bg-[#1a3c5e]/10",
			loading: propLoading,
		},
		{
			title: "Active Bookings",
			value: activeBookings,
			sub: `${pendingBookings} pending`,
			icon: CalendarIcon,
			href: "/Owner/bookings",
			color: "text-blue-600",
			bg: "bg-blue-50",
			loading: bLoading,
		},
		{
			title: "Revenue",
			value: `₹${totalRevenue.toLocaleString()}`,
			sub: "confirmed payments",
			icon: WalletIcon,
			href: "/Owner/payments",
			color: "text-green-600",
			bg: "bg-green-50",
			loading: pLoading,
		},
		{
			title: "Notifications",
			value: unreadCount,
			sub: "unread",
			icon: BellIcon,
			href: "/Owner/notifications",
			color: "text-amber-600",
			bg: "bg-amber-50",
			loading: false,
		},
	];

	return (
		<div className="w-full space-y-6">
			<div>
				<h1 className="font-bold text-3xl text-[#1a3c5e]">Dashboard</h1>
				<p className="mt-1 text-muted-foreground text-sm">
					Overview of your parking operations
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
											<Skeleton className="mt-1 h-8 w-20" />
										) : (
											<p className="mt-1 font-bold text-2xl text-[#1a1a2e]">
												{stat.value}
											</p>
										)}
										<p className="mt-0.5 text-muted-foreground text-xs">
											{stat.sub}
										</p>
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

			{/* OCCUPANCY */}
			<div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
				<Card className="border-black/[0.07] bg-white">
					<CardHeader className="pb-3">
						<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
							<ParkingSquareIcon className="h-4 w-4" /> Slot Occupancy
						</CardTitle>
					</CardHeader>
					<CardContent>
						{propLoading ? (
							<Skeleton className="h-24 rounded-lg" />
						) : totalSlots === 0 ? (
							<div className="py-8 text-center">
								<ParkingSquareIcon className="mx-auto mb-2 h-8 w-8 text-muted-foreground/30" />
								<p className="text-muted-foreground text-sm">
									No slots added yet
								</p>
								<Link
									className="mt-1 inline-block font-medium text-[#1a3c5e] text-sm hover:underline"
									href="/Owner/slots"
								>
									Add your first slot →
								</Link>
							</div>
						) : (
							<div className="space-y-3">
								<div className="flex items-center justify-between text-sm">
									<span className="text-muted-foreground">
										{bookedSlots} booked / {totalSlots} total
									</span>
									<span className="font-semibold text-[#1a3c5e]">
										{totalSlots > 0
											? Math.round((bookedSlots / totalSlots) * 100)
											: 0}
										% occupied
									</span>
								</div>
								<div className="h-3 w-full overflow-hidden rounded-full bg-[#f0f4f8]">
									<div
										className="h-full rounded-full bg-[#1a3c5e] transition-all"
										style={{
											width: `${totalSlots > 0 ? (bookedSlots / totalSlots) * 100 : 0}%`,
										}}
									/>
								</div>
								<div className="grid grid-cols-3 gap-2 text-center">
									{[
										{
											label: "Available",
											value: availableSlots,
											color: "text-green-600",
										},
										{
											label: "Booked",
											value: bookedSlots,
											color: "text-[#1a3c5e]",
										},
										{
											label: "Maintenance",
											value:
												properties?.reduce(
													(sum, p) =>
														sum +
														(p.slots?.filter((s) => s.status === "maintenance")
															.length ?? 0),
													0,
												) ?? 0,
											color: "text-amber-600",
										},
									].map((item) => (
										<div
											className="rounded-lg bg-[#f0f4f8] p-2"
											key={item.label}
										>
											<p className={`font-bold text-xl ${item.color}`}>
												{item.value}
											</p>
											<p className="text-muted-foreground text-xs">
												{item.label}
											</p>
										</div>
									))}
								</div>
							</div>
						)}
					</CardContent>
				</Card>

				{/* QUICK LINKS */}
				<Card className="border-black/[0.07] bg-white">
					<CardHeader className="pb-3">
						<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
							<BarChart3Icon className="h-4 w-4" /> Quick Actions
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="grid grid-cols-2 gap-3">
							{[
								{
									label: "Add Slot",
									href: "/Owner/slots",
									icon: ParkingSquareIcon,
									color: "bg-[#1a3c5e]/10 text-[#1a3c5e]",
								},
								{
									label: "View Bookings",
									href: "/Owner/bookings",
									icon: CalendarIcon,
									color: "bg-blue-50 text-blue-600",
								},
								{
									label: "Payments",
									href: "/Owner/payments",
									icon: WalletIcon,
									color: "bg-green-50 text-green-600",
								},
								{
									label: "Customers",
									href: "/Owner/customers",
									icon: UsersIcon,
									color: "bg-purple-50 text-purple-600",
								},
								{
									label: "Pricing",
									href: "/Owner/pricing",
									icon: BarChart3Icon,
									color: "bg-amber-50 text-amber-600",
								},
								{
									label: "Reports",
									href: "/Owner/reports",
									icon: BarChart3Icon,
									color: "bg-pink-50 text-pink-600",
								},
							].map((item) => (
								<Link href={item.href} key={item.label}>
									<div
										className={`flex items-center gap-3 rounded-xl p-3 transition hover:-translate-y-0.5 hover:shadow-sm ${item.color.split(" ")[0]} border border-black/[0.05]`}
									>
										<item.icon
											className={`h-5 w-5 ${item.color.split(" ")[1]}`}
										/>
										<span
											className={`font-medium text-sm ${item.color.split(" ")[1]}`}
										>
											{item.label}
										</span>
									</div>
								</Link>
							))}
						</div>
					</CardContent>
				</Card>
			</div>

			{/* RECENT BOOKINGS */}
			<Card className="border-black/[0.07] bg-white">
				<CardHeader className="pb-3">
					<div className="flex items-center justify-between">
						<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
							<CalendarIcon className="h-4 w-4" /> Recent Bookings
						</CardTitle>
						<Link
							className="font-medium text-[#1a3c5e] text-xs hover:underline"
							href="/Owner/bookings"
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
						<div className="py-8 text-center">
							<CalendarIcon className="mx-auto mb-2 h-8 w-8 text-muted-foreground/30" />
							<p className="text-muted-foreground text-sm">No bookings yet</p>
						</div>
					) : (
						<div className="space-y-2">
							{recentBookings.map((bk) => (
								<Link href={`/Owner/bookings/${bk.id}`} key={bk.id}>
									<div className="flex items-center justify-between rounded-lg border border-black/[0.05] bg-[#f0f4f8] px-4 py-3 transition hover:bg-[#e8eef4]">
										<div>
											<p className="font-medium text-[#1a1a2e] text-sm">
												{bk.customer.name}
											</p>
											<p className="text-muted-foreground text-xs">
												Slot {bk.slot.slotNumber} · {bk.bookingRef}
											</p>
										</div>
										<div className="flex items-center gap-3">
											<p className="font-semibold text-[#1a3c5e] text-sm">
												₹{Number(bk.totalAmount).toLocaleString()}
											</p>
											<Badge
												className={`border-0 capitalize ${STATUS_COLORS[bk.status] ?? ""}`}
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
