"use client";
import {
	BarChart3Icon,
	CalendarIcon,
	ParkingSquareIcon,
	TrendingUpIcon,
	WalletIcon,
} from "lucide-react";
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

export default function OwnerReportsPage() {
	const { data: revenue, isLoading: rLoading } =
		api.report.getRevenueSummary.useQuery();
	const { data: bookingStats, isLoading: bLoading } =
		api.report.getBookingStats.useQuery();
	const { data: occupancy, isLoading: oLoading } =
		api.report.getOccupancy.useQuery();

	return (
		<div className="w-full space-y-6">
			<div>
				<h1 className="font-bold text-3xl text-[#1a3c5e]">
					Reports & Analytics
				</h1>
				<p className="mt-1 text-muted-foreground text-sm">
					Insights into your parking business performance
				</p>
			</div>

			{/* REVENUE SUMMARY */}
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
				{rLoading
					? [1, 2, 3].map((i) => (
							<Skeleton className="h-24 rounded-xl" key={i} />
						))
					: [
							{
								label: "Total Revenue",
								value: `₹${(revenue?.totalRevenue ?? 0).toLocaleString()}`,
								icon: WalletIcon,
								color: "text-green-600",
								bg: "bg-green-50",
							},
							{
								label: "Refunded",
								value: `₹${(revenue?.refunded ?? 0).toLocaleString()}`,
								icon: TrendingUpIcon,
								color: "text-blue-600",
								bg: "bg-blue-50",
							},
							{
								label: "Pending",
								value: `₹${(revenue?.pending ?? 0).toLocaleString()}`,
								icon: WalletIcon,
								color: "text-amber-600",
								bg: "bg-amber-50",
							},
						].map((s) => (
							<Card className="border-black/[0.07] bg-white" key={s.label}>
								<CardContent className="p-5">
									<div className="flex items-center justify-between">
										<div>
											<p className="text-muted-foreground text-sm">{s.label}</p>
											<p className={`mt-1 font-bold text-2xl ${s.color}`}>
												{s.value}
											</p>
										</div>
										<div
											className={`flex h-10 w-10 items-center justify-center rounded-xl ${s.bg}`}
										>
											<s.icon className={`h-5 w-5 ${s.color}`} />
										</div>
									</div>
								</CardContent>
							</Card>
						))}
			</div>

			{/* BOOKING STATS */}
			<div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
				<Card className="border-black/[0.07] bg-white">
					<CardHeader className="pb-3">
						<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
							<CalendarIcon className="h-4 w-4" /> Booking Statistics
						</CardTitle>
					</CardHeader>
					<CardContent>
						{bLoading ? (
							<Skeleton className="h-32 rounded-lg" />
						) : (
							<div className="space-y-3">
								<div className="grid grid-cols-2 gap-3">
									{[
										{
											label: "Total",
											value: bookingStats?.total ?? 0,
											color: "text-[#1a3c5e]",
											bg: "bg-[#1a3c5e]/10",
										},
										{
											label: "Confirmed",
											value: bookingStats?.confirmed ?? 0,
											color: "text-blue-600",
											bg: "bg-blue-50",
										},
										{
											label: "Completed",
											value: bookingStats?.completed ?? 0,
											color: "text-green-600",
											bg: "bg-green-50",
										},
										{
											label: "Cancelled",
											value: bookingStats?.cancelled ?? 0,
											color: "text-gray-500",
											bg: "bg-gray-50",
										},
									].map((s) => (
										<div
											className={`rounded-xl ${s.bg} p-4 text-center`}
											key={s.label}
										>
											<p className={`font-bold text-2xl ${s.color}`}>
												{s.value}
											</p>
											<p className="mt-0.5 text-muted-foreground text-xs">
												{s.label}
											</p>
										</div>
									))}
								</div>

								{bookingStats && bookingStats.total > 0 && (
									<div className="rounded-lg bg-[#f0f4f8] p-3 text-sm">
										<p className="font-medium text-muted-foreground text-xs">
											Completion Rate
										</p>
										<div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white">
											<div
												className="h-full rounded-full bg-green-500 transition-all"
												style={{
													width: `${Math.round((bookingStats.completed / bookingStats.total) * 100)}%`,
												}}
											/>
										</div>
										<p className="mt-1 text-right text-muted-foreground text-xs">
											{Math.round(
												(bookingStats.completed / bookingStats.total) * 100,
											)}
											%
										</p>
									</div>
								)}
							</div>
						)}
					</CardContent>
				</Card>

				{/* OCCUPANCY BY PROPERTY */}
				<Card className="border-black/[0.07] bg-white">
					<CardHeader className="pb-3">
						<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
							<ParkingSquareIcon className="h-4 w-4" /> Occupancy by Property
						</CardTitle>
					</CardHeader>
					<CardContent>
						{oLoading ? (
							<div className="space-y-3">
								{[1, 2].map((i) => (
									<Skeleton className="h-14 rounded-lg" key={i} />
								))}
							</div>
						) : !occupancy?.length ? (
							<div className="py-8 text-center">
								<ParkingSquareIcon className="mx-auto mb-2 h-8 w-8 text-muted-foreground/30" />
								<p className="text-muted-foreground text-sm">No data yet</p>
							</div>
						) : (
							<div className="space-y-3">
								{occupancy.map((prop) => {
									const rate =
										prop.total > 0
											? Math.round((prop.booked / prop.total) * 100)
											: 0;
									return (
										<div className="space-y-1.5" key={prop.name}>
											<div className="flex items-center justify-between text-sm">
												<span className="font-medium text-[#1a1a2e]">
													{prop.name}
												</span>
												<span className="text-muted-foreground">
													{prop.booked}/{prop.total} · {rate}%
												</span>
											</div>
											<div className="h-2.5 w-full overflow-hidden rounded-full bg-[#f0f4f8]">
												<div
													className="h-full rounded-full bg-[#1a3c5e] transition-all"
													style={{ width: `${rate}%` }}
												/>
											</div>
										</div>
									);
								})}
							</div>
						)}
					</CardContent>
				</Card>
			</div>

			{/* RECENT BOOKING LOG */}
			<Card className="border-black/[0.07] bg-white">
				<CardHeader className="pb-3">
					<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
						<BarChart3Icon className="h-4 w-4" /> Recent Booking Log
					</CardTitle>
				</CardHeader>
				<CardContent>
					{bLoading ? (
						<div className="space-y-2">
							{[1, 2, 3].map((i) => (
								<Skeleton className="h-12 rounded-lg" key={i} />
							))}
						</div>
					) : !bookingStats?.bookings?.length ? (
						<p className="py-6 text-center text-muted-foreground text-sm">
							No bookings yet
						</p>
					) : (
						<div className="space-y-2">
							{bookingStats.bookings.slice(0, 10).map((bk) => (
								<div
									className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-black/[0.05] bg-[#f0f4f8] px-3 py-2 text-sm"
									key={bk.id}
								>
									<div>
										<p className="font-medium text-[#1a1a2e]">
											{bk.property.name}
										</p>
										<p className="text-muted-foreground text-xs">
											Slot {bk.slot.slotNumber} ·{" "}
											{new Date(bk.createdAt).toLocaleDateString("en-IN")}
										</p>
									</div>
									<div className="flex items-center gap-2">
										<span className="font-semibold text-[#1a3c5e]">
											₹{Number(bk.totalAmount).toLocaleString()}
										</span>
										<Badge
											className={`border-0 capitalize ${STATUS_COLORS[bk.status] ?? ""}`}
										>
											{bk.status}
										</Badge>
									</div>
								</div>
							))}
						</div>
					)}
				</CardContent>
			</Card>
		</div>
	);
}
