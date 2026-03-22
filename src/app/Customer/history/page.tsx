"use client";
import { ClockIcon, MapPinIcon, SearchIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

const STATUS_COLORS: Record<string, string> = {
	pending: "bg-yellow-50 text-yellow-700",
	confirmed: "bg-blue-50 text-blue-700",
	completed: "bg-green-50 text-green-700",
	cancelled: "bg-gray-50 text-gray-600",
	overstay: "bg-red-50 text-red-600",
};

export default function CustomerHistoryPage() {
	const [search, setSearch] = useState("");
	const { data: bookings, isLoading } = api.booking.getMyBookings.useQuery();
	const { data: payments } = api.payment.getMyPayments.useQuery();

	const filtered = bookings?.filter(
		(b) =>
			b.bookingRef.toLowerCase().includes(search.toLowerCase()) ||
			b.property.name.toLowerCase().includes(search.toLowerCase()) ||
			b.property.city.toLowerCase().includes(search.toLowerCase()),
	);

	const totalSpent =
		payments
			?.filter((p) => p.status === "confirmed")
			.reduce((sum, p) => sum + Number(p.amount), 0) ?? 0;

	return (
		<div className="w-full space-y-6">
			<div>
				<h1 className="font-bold text-3xl text-[#1a3c5e]">History</h1>
				<p className="mt-1 text-muted-foreground text-sm">
					All your past and current bookings
				</p>
			</div>

			{/* SUMMARY */}
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
				{[
					{
						label: "Total Bookings",
						value: bookings?.length ?? 0,
						color: "text-[#1a3c5e]",
					},
					{
						label: "Completed",
						value:
							bookings?.filter((b) => b.status === "completed").length ?? 0,
						color: "text-green-600",
					},
					{
						label: "Total Spent",
						value: `₹${totalSpent.toLocaleString()}`,
						color: "text-amber-600",
					},
				].map((s) => (
					<Card className="border-black/[0.07] bg-white" key={s.label}>
						<CardContent className="p-5">
							<p className="text-muted-foreground text-sm">{s.label}</p>
							<p className={`mt-1 font-bold text-2xl ${s.color}`}>{s.value}</p>
						</CardContent>
					</Card>
				))}
			</div>

			{/* SEARCH */}
			<div className="relative">
				<SearchIcon className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
				<Input
					className="bg-white pl-9"
					onChange={(e) => setSearch(e.target.value)}
					placeholder="Search by ref, location..."
					value={search}
				/>
			</div>

			{/* LIST */}
			<Card className="border-black/[0.07] bg-white">
				<CardHeader className="pb-3">
					<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
						<ClockIcon className="h-4 w-4" /> Booking History
					</CardTitle>
				</CardHeader>
				<CardContent>
					{isLoading ? (
						<div className="space-y-3">
							{[1, 2, 3].map((i) => (
								<Skeleton className="h-16 rounded-lg" key={i} />
							))}
						</div>
					) : !filtered?.length ? (
						<div className="py-12 text-center">
							<ClockIcon className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
							<p className="text-muted-foreground text-sm">No bookings found</p>
						</div>
					) : (
						<div className="space-y-2">
							{filtered.map((bk) => (
								<Link href={`/Customer/bookings/${bk.id}`} key={bk.id}>
									<div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-black/[0.05] bg-[#f0f4f8] px-4 py-3 transition hover:bg-[#e8eef4]">
										<div>
											<p className="font-medium text-[#1a1a2e]">
												{bk.property.name}
											</p>
											<p className="flex items-center gap-1 text-muted-foreground text-xs">
												<MapPinIcon className="h-3 w-3" />
												Slot {bk.slot.slotNumber} · {bk.bookingRef}
											</p>
											<p className="text-muted-foreground text-xs">
												{new Date(bk.checkIn).toLocaleDateString("en-IN", {
													dateStyle: "medium",
												})}
											</p>
										</div>
										<div className="flex items-center gap-3">
											<p className="font-bold text-[#1a3c5e] text-sm">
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
