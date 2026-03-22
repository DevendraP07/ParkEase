"use client";
import {
	AlertTriangleIcon,
	ArrowLeftIcon,
	CalendarIcon,
	Loader2Icon,
	MapPinIcon,
	UserIcon,
	WalletIcon,
} from "lucide-react";
import Link from "next/link";
import { use, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

const STATUS_COLORS: Record<string, string> = {
	pending: "bg-yellow-50 text-yellow-700",
	confirmed: "bg-blue-50 text-blue-700",
	completed: "bg-green-50 text-green-700",
	cancelled: "bg-gray-50 text-gray-600",
	overstay: "bg-red-50 text-red-600",
};

export default function OwnerBookingDetailPage({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const { id } = use(params);
	const utils = api.useUtils();
	const [penaltyAmount, setPenaltyAmount] = useState("");
	const [penaltyOpen, setPenaltyOpen] = useState(false);
	const [modifyOpen, setModifyOpen] = useState(false);
	const [newCheckIn, setNewCheckIn] = useState("");
	const [newCheckOut, setNewCheckOut] = useState("");

	const { data: bk, isLoading } = api.booking.getById.useQuery({ id });

	const { mutate: confirm, isPending: confirming } =
		api.booking.confirm.useMutation({
			onSuccess: () => {
				toast.success("Booking confirmed");
				void utils.booking.getById.invalidate({ id });
			},
			onError: (e) => toast.error(e.message),
		});

	const { mutate: cancel, isPending: cancelling } =
		api.booking.cancel.useMutation({
			onSuccess: () => {
				toast.success("Booking cancelled");
				void utils.booking.getById.invalidate({ id });
			},
			onError: (e) => toast.error(e.message),
		});

	const { mutate: applyPenalty, isPending: applyingPenalty } =
		api.booking.applyPenalty.useMutation({
			onSuccess: () => {
				toast.success("Penalty applied");
				setPenaltyOpen(false);
				setPenaltyAmount("");
				void utils.booking.getById.invalidate({ id });
			},
			onError: (e) => toast.error(e.message),
		});

	const { mutate: modifyTiming, isPending: modifying } =
		api.booking.modifyTiming.useMutation({
			onSuccess: () => {
				toast.success("Timing updated");
				setModifyOpen(false);
				void utils.booking.getById.invalidate({ id });
			},
			onError: (e) => toast.error(e.message),
		});

	const { mutate: processRefund, isPending: refunding } =
		api.payment.processRefund.useMutation({
			onSuccess: () => {
				toast.success("Refund processed");
				void utils.booking.getById.invalidate({ id });
			},
			onError: (e) => toast.error(e.message),
		});

	if (isLoading) {
		return (
			<div className="w-full space-y-4">
				<Skeleton className="h-8 w-48" />
				<Skeleton className="h-64 rounded-xl" />
			</div>
		);
	}
	if (!bk) return <p className="text-muted-foreground">Booking not found</p>;

	return (
		<div className="w-full space-y-6">
			<div className="flex items-center gap-3">
				<Button asChild className="border-black/10" size="sm" variant="outline">
					<Link href="/Owner/bookings">
						<ArrowLeftIcon className="mr-1 h-4 w-4" /> Back
					</Link>
				</Button>
				<div>
					<h1 className="font-bold text-2xl text-[#1a3c5e]">Booking Details</h1>
					<p className="text-muted-foreground text-sm">{bk.bookingRef}</p>
				</div>
				<Badge
					className={`ml-auto border-0 capitalize ${STATUS_COLORS[bk.status] ?? ""}`}
				>
					{bk.status}
				</Badge>
			</div>

			<div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
				<div className="space-y-4 lg:col-span-2">
					{/* CUSTOMER */}
					<Card className="border-black/[0.07] bg-white">
						<CardHeader className="pb-2">
							<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
								<UserIcon className="h-4 w-4" /> Customer
							</CardTitle>
						</CardHeader>
						<CardContent className="grid grid-cols-2 gap-4 text-sm">
							{[
								{ label: "Name", value: bk.customer.name },
								{ label: "Email", value: bk.customer.email },
								{ label: "Phone", value: bk.customer.phone ?? "—" },
							].map((f) => (
								<div key={f.label}>
									<p className="text-muted-foreground text-xs">{f.label}</p>
									<p className="font-medium text-[#1a1a2e]">{f.value}</p>
								</div>
							))}
						</CardContent>
					</Card>

					{/* SLOT & TIMING */}
					<Card className="border-black/[0.07] bg-white">
						<CardHeader className="pb-2">
							<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
								<MapPinIcon className="h-4 w-4" /> Slot & Timing
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3">
							<div className="grid grid-cols-2 gap-4 text-sm">
								<div>
									<p className="text-muted-foreground text-xs">Property</p>
									<p className="font-medium">{bk.property.name}</p>
								</div>
								<div>
									<p className="text-muted-foreground text-xs">Slot</p>
									<p className="font-medium">
										{bk.slot.slotNumber} ({bk.slot.slotType})
									</p>
								</div>
							</div>
							<Separator />
							<div className="grid grid-cols-2 gap-4 text-sm">
								<div>
									<p className="text-muted-foreground text-xs">Check-In</p>
									<p className="font-medium">
										{new Date(bk.checkIn).toLocaleString("en-IN", {
											dateStyle: "medium",
											timeStyle: "short",
										})}
									</p>
								</div>
								<div>
									<p className="text-muted-foreground text-xs">Check-Out</p>
									<p className="font-medium">
										{new Date(bk.checkOut).toLocaleString("en-IN", {
											dateStyle: "medium",
											timeStyle: "short",
										})}
									</p>
								</div>
								<div>
									<p className="text-muted-foreground text-xs">Duration</p>
									<p className="font-medium">{bk.totalHours}h</p>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>

				{/* SIDEBAR */}
				<div className="space-y-4">
					{/* PAYMENT */}
					<Card className="border-black/[0.07] bg-white">
						<CardHeader className="pb-2">
							<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
								<WalletIcon className="h-4 w-4" /> Payment
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3">
							<div className="space-y-2 text-sm">
								<div className="flex justify-between">
									<span className="text-muted-foreground">Base</span>
									<span>₹{Number(bk.baseAmount).toLocaleString()}</span>
								</div>
								{Number(bk.penaltyAmount) > 0 && (
									<div className="flex justify-between text-red-500">
										<span>Penalty</span>
										<span>+₹{Number(bk.penaltyAmount).toLocaleString()}</span>
									</div>
								)}
								<Separator />
								<div className="flex justify-between font-bold">
									<span>Total</span>
									<span className="text-[#1a3c5e]">
										₹{Number(bk.totalAmount).toLocaleString()}
									</span>
								</div>
							</div>
							{bk.payment && (
								<div className="rounded-lg bg-[#f0f4f8] p-3 text-sm">
									<Badge
										className={`border-0 capitalize ${
											bk.payment.status === "confirmed"
												? "bg-green-50 text-green-700"
												: bk.payment.status === "refunded"
													? "bg-blue-50 text-blue-700"
													: "bg-yellow-50 text-yellow-700"
										}`}
									>
										{bk.payment.status}
									</Badge>
									{bk.payment.transactionRef && (
										<p className="mt-1 text-muted-foreground text-xs">
											{bk.payment.transactionRef}
										</p>
									)}
									{bk.payment.status === "confirmed" && (
										<Button
											className="mt-2 w-full border-red-200 text-red-500 hover:bg-red-50"
											disabled={refunding}
											onClick={() =>
												processRefund({ paymentId: bk.payment?.id })
											}
											size="sm"
											variant="outline"
										>
											{refunding ? (
												<Loader2Icon className="mr-2 h-3 w-3 animate-spin" />
											) : (
												"Process Refund"
											)}
										</Button>
									)}
								</div>
							)}
						</CardContent>
					</Card>

					{/* ACTIONS */}
					<div className="space-y-2">
						{bk.status === "pending" && (
							<Button
								className="w-full bg-green-600 text-white hover:bg-green-700"
								disabled={confirming}
								onClick={() => confirm({ id: bk.id })}
							>
								{confirming ? (
									<Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
								) : (
									"Confirm Booking"
								)}
							</Button>
						)}

						{["pending", "confirmed"].includes(bk.status) && (
							<>
								{/* MODIFY TIMING */}
								<Dialog onOpenChange={setModifyOpen} open={modifyOpen}>
									<DialogTrigger asChild>
										<Button
											className="w-full border-black/10 text-[#1a3c5e]"
											variant="outline"
										>
											<CalendarIcon className="mr-2 h-4 w-4" /> Modify Timing
										</Button>
									</DialogTrigger>
									<DialogContent className="sm:max-w-sm">
										<DialogHeader>
											<DialogTitle>Modify Booking Timing</DialogTitle>
										</DialogHeader>
										<div className="space-y-4">
											<div className="space-y-1.5">
												<Label>New Check-In</Label>
												<Input
													onChange={(e) => setNewCheckIn(e.target.value)}
													type="datetime-local"
													value={newCheckIn}
												/>
											</div>
											<div className="space-y-1.5">
												<Label>New Check-Out</Label>
												<Input
													onChange={(e) => setNewCheckOut(e.target.value)}
													type="datetime-local"
													value={newCheckOut}
												/>
											</div>
											<Button
												className="w-full bg-[#1a3c5e] text-white hover:bg-[#2a5a8a]"
												disabled={modifying || !newCheckIn || !newCheckOut}
												onClick={() =>
													modifyTiming({
														id: bk.id,
														checkIn: new Date(newCheckIn),
														checkOut: new Date(newCheckOut),
													})
												}
											>
												{modifying ? (
													<Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
												) : (
													"Update Timing"
												)}
											</Button>
										</div>
									</DialogContent>
								</Dialog>

								{/* PENALTY */}
								<Dialog onOpenChange={setPenaltyOpen} open={penaltyOpen}>
									<DialogTrigger asChild>
										<Button
											className="w-full border-amber-200 text-amber-600 hover:bg-amber-50"
											variant="outline"
										>
											<AlertTriangleIcon className="mr-2 h-4 w-4" /> Apply
											Penalty
										</Button>
									</DialogTrigger>
									<DialogContent className="sm:max-w-sm">
										<DialogHeader>
											<DialogTitle>Apply Overstay Penalty</DialogTitle>
										</DialogHeader>
										<div className="space-y-4">
											<div className="space-y-1.5">
												<Label>Penalty Amount (₹)</Label>
												<Input
													onChange={(e) => setPenaltyAmount(e.target.value)}
													placeholder="100"
													type="number"
													value={penaltyAmount}
												/>
											</div>
											<Button
												className="w-full bg-amber-500 text-white hover:bg-amber-600"
												disabled={applyingPenalty || !penaltyAmount}
												onClick={() =>
													applyPenalty({
														id: bk.id,
														penaltyAmount: Number(penaltyAmount),
													})
												}
											>
												{applyingPenalty ? (
													<Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
												) : (
													"Apply Penalty"
												)}
											</Button>
										</div>
									</DialogContent>
								</Dialog>

								<Button
									className="w-full border-red-200 text-red-500 hover:bg-red-50"
									disabled={cancelling}
									onClick={() => cancel({ id: bk.id })}
									variant="outline"
								>
									{cancelling ? (
										<Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
									) : (
										"Cancel Booking"
									)}
								</Button>
							</>
						)}
					</div>
				</div>
			</div>
		</div>
	);
}
