"use client";
import { CalendarIcon, Loader2Icon, MapPinIcon } from "lucide-react";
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

export default function CustomerBookingsPage() {
	const [tab, setTab] = useState("all");
	const utils = api.useUtils();

	const { data: bookings, isLoading } = api.booking.getMyBookings.useQuery();

	const { mutate: cancelBooking, isPending: cancelling } =
		api.booking.cancel.useMutation({
			onSuccess: () => {
				toast.success("Booking cancelled");
				void utils.booking.getMyBookings.invalidate();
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
				<h1 className="font-bold text-3xl text-[#1a3c5e]">My Bookings</h1>
				<p className="mt-1 text-muted-foreground text-sm">
					Manage your parking reservations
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
						<CalendarIcon className="h-4 w-4" />
						{tab === "all"
							? "All Bookings"
							: `${tab.charAt(0).toUpperCase() + tab.slice(1)} Bookings`}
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
							<Link
								className="mt-2 inline-block font-medium text-[#1a3c5e] text-sm hover:underline"
								href="/Customer/slots"
							>
								Find a parking slot →
							</Link>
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
													{bk.property.name}
												</p>
												<Badge
													className={`border-0 capitalize ${STATUS_COLORS[bk.status] ?? ""}`}
												>
													{bk.status}
												</Badge>
											</div>
											<p className="mt-1 flex items-center gap-1 text-muted-foreground text-xs">
												<MapPinIcon className="h-3 w-3" />
												Slot {bk.slot.slotNumber} · {bk.property.city}
											</p>
											<p className="mt-1 text-muted-foreground text-xs">
												Ref: {bk.bookingRef}
											</p>
											<p className="mt-1 text-muted-foreground text-xs">
												{new Date(bk.checkIn).toLocaleString("en-IN", {
													dateStyle: "medium",
													timeStyle: "short",
												})}{" "}
												→{" "}
												{new Date(bk.checkOut).toLocaleString("en-IN", {
													dateStyle: "medium",
													timeStyle: "short",
												})}
											</p>
										</div>
										<div className="flex flex-col items-end gap-2">
											<p className="font-bold text-[#1a3c5e] text-lg">
												₹{Number(bk.totalAmount).toLocaleString()}
											</p>
											<div className="flex gap-2">
												<Button
													asChild
													className="border-black/10 text-[#1a3c5e]"
													size="sm"
													variant="outline"
												>
													<Link href={`/Customer/bookings/${bk.id}`}>
														Details
													</Link>
												</Button>
												{["pending", "confirmed"].includes(bk.status) && (
													<Button
														className="border-red-200 text-red-500 hover:bg-red-50"
														disabled={cancelling}
														onClick={() => cancelBooking({ id: bk.id })}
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
