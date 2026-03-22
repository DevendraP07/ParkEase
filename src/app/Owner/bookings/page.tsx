"use client";
import { CalendarIcon, Loader2Icon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api } from "@/trpc/react";

const STATUS_COLORS: Record<string, string> = {
	pending: "bg-yellow-50 text-yellow-700",
	confirmed: "bg-blue-50 text-blue-700",
	completed: "bg-green-50 text-green-700",
	cancelled: "bg-gray-50 text-gray-600",
	overstay: "bg-red-50 text-red-600",
};

export default function OwnerBookingsPage() {
	const [tab, setTab] = useState("all");
	const utils = api.useUtils();

	const { data: bookings, isLoading } = api.booking.getOwnerBookings.useQuery();

	const { mutate: confirm, isPending: confirming } =
		api.booking.confirm.useMutation({
			onSuccess: () => {
				toast.success("Booking confirmed");
				void utils.booking.getOwnerBookings.invalidate();
			},
			onError: (e) => toast.error(e.message),
		});

	const { mutate: cancel, isPending: cancelling } =
		api.booking.cancel.useMutation({
			onSuccess: () => {
				toast.success("Booking cancelled");
				void utils.booking.getOwnerBookings.invalidate();
			},
			onError: (e) => toast.error(e.message),
		});

	const filtered = bookings?.filter((b) => {
		if (tab === "all") return true;
		if (tab === "active") return ["pending", "confirmed"].includes(b.status);
		if (tab === "completed") return b.status === "completed";
		if (tab === "cancelled") return b.status === "cancelled";
		return true;
	});

	return (
		<div className="w-full space-y-6">
			<div>
				<h1 className="font-bold text-3xl text-[#1a3c5e]">Bookings</h1>
				<p className="mt-1 text-muted-foreground text-sm">
					Manage all customer bookings
				</p>
			</div>

			<Tabs onValueChange={setTab} value={tab}>
				<TabsList className="border border-black/[0.07] bg-white">
					<TabsTrigger value="all">All</TabsTrigger>
					<TabsTrigger value="active">Active</TabsTrigger>
					<TabsTrigger value="completed">Completed</TabsTrigger>
					<TabsTrigger value="cancelled">Cancelled</TabsTrigger>
				</TabsList>
			</Tabs>

			<Card className="border-black/[0.07] bg-white">
				<CardHeader className="pb-3">
					<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
						<CalendarIcon className="h-4 w-4" /> All Bookings
					</CardTitle>
				</CardHeader>
				<CardContent>
					{isLoading ? (
						<div className="space-y-3">
							{[1, 2, 3].map((i) => (
								<Skeleton className="h-20 rounded-lg" key={i} />
							))}
						</div>
					) : !filtered?.length ? (
						<div className="py-12 text-center">
							<CalendarIcon className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
							<p className="text-muted-foreground text-sm">No bookings found</p>
						</div>
					) : (
						<div className="space-y-3">
							{filtered.map((bk) => (
								<div
									className="rounded-lg border border-black/[0.05] bg-[#f0f4f8] p-4"
									key={bk.id}
								>
									<div className="flex flex-wrap items-start justify-between gap-3">
										<div className="flex-1">
											<div className="flex flex-wrap items-center gap-2">
												<p className="font-semibold text-[#1a1a2e]">
													{bk.customer.name}
												</p>
												<Badge
													className={`border-0 capitalize ${STATUS_COLORS[bk.status] ?? ""}`}
												>
													{bk.status}
												</Badge>
											</div>
											<p className="mt-0.5 text-muted-foreground text-xs">
												{bk.property.name} · Slot {bk.slot.slotNumber}
											</p>
											<p className="text-muted-foreground text-xs">
												{bk.bookingRef} · {bk.customer.email}
											</p>
											<p className="mt-1 text-muted-foreground text-xs">
												{new Date(bk.checkIn).toLocaleString("en-IN", {
													dateStyle: "short",
													timeStyle: "short",
												})}{" "}
												→{" "}
												{new Date(bk.checkOut).toLocaleString("en-IN", {
													dateStyle: "short",
													timeStyle: "short",
												})}
											</p>
										</div>
										<div className="flex flex-col items-end gap-2">
											<p className="font-bold text-[#1a3c5e] text-lg">
												₹{Number(bk.totalAmount).toLocaleString()}
											</p>
											<div className="flex flex-wrap gap-2">
												<Button
													asChild
													className="border-black/10 text-[#1a3c5e]"
													size="sm"
													variant="outline"
												>
													<Link href={`/Owner/bookings/${bk.id}`}>Details</Link>
												</Button>
												{bk.status === "pending" && (
													<Button
														className="bg-green-600 text-white hover:bg-green-700"
														disabled={confirming}
														onClick={() => confirm({ id: bk.id })}
														size="sm"
													>
														{confirming ? (
															<Loader2Icon className="h-3 w-3 animate-spin" />
														) : (
															"Confirm"
														)}
													</Button>
												)}
												{["pending", "confirmed"].includes(bk.status) && (
													<Button
														className="border-red-200 text-red-500 hover:bg-red-50"
														disabled={cancelling}
														onClick={() => cancel({ id: bk.id })}
														size="sm"
														variant="outline"
													>
														{cancelling ? (
															<Loader2Icon className="h-3 w-3 animate-spin" />
														) : (
															"Cancel"
														)}
													</Button>
												)}
											</div>
										</div>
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
