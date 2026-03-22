"use client";
import {
	ArrowLeftIcon,
	CalendarIcon,
	CarIcon,
	Loader2Icon,
	MapPinIcon,
	WalletIcon,
} from "lucide-react";
import Link from "next/link";
import { use, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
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

export default function CustomerBookingDetailPage({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const { id } = use(params);
	const utils = api.useUtils();
	const [payMethod, setPayMethod] = useState<string>("upi");

	const { data: bk, isLoading } = api.booking.getById.useQuery({ id });

	const { mutate: cancelBooking, isPending: cancelling } =
		api.booking.cancel.useMutation({
			onSuccess: () => {
				toast.success("Booking cancelled");
				void utils.booking.getById.invalidate({ id });
			},
			onError: (e) => toast.error(e.message),
		});

	const { mutate: makePayment, isPending: paying } =
		api.payment.makePayment.useMutation({
			onSuccess: () => {
				toast.success("Payment successful!");
				void utils.booking.getById.invalidate({ id });
			},
			onError: (e) => toast.error(e.message),
		});

	const { mutate: completeBooking, isPending: completing } =
		api.booking.complete.useMutation({
			onSuccess: () => {
				toast.success("Check-out completed");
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

	const paymentStatus = bk.payment?.status;
	const canPay =
		["pending", "confirmed"].includes(bk.status) &&
		paymentStatus !== "confirmed";
	const canCancel = ["pending", "confirmed"].includes(bk.status);
	const canCheckOut = bk.status === "confirmed" && !bk.actualCheckOut;

	return (
		<div className="w-full space-y-6">
			<div className="flex items-center gap-3">
				<Button asChild className="border-black/10" size="sm" variant="outline">
					<Link href="/Customer/bookings">
						<ArrowLeftIcon className="mr-1 h-4 w-4" /> Back
					</Link>
				</Button>
				<div>
					<h1 className="font-bold text-2xl text-[#1a3c5e]">Booking Details</h1>
					<p className="text-muted-foreground text-sm">{bk.bookingRef}</p>
				</div>
			</div>

			<div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
				{/* MAIN INFO */}
				<div className="space-y-4 lg:col-span-2">
					<Card className="border-black/[0.07] bg-white">
						<CardHeader className="pb-2">
							<div className="flex items-center justify-between">
								<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
									<MapPinIcon className="h-4 w-4" /> Location & Slot
								</CardTitle>
								<Badge
									className={`border-0 capitalize ${STATUS_COLORS[bk.status] ?? ""}`}
								>
									{bk.status}
								</Badge>
							</div>
						</CardHeader>
						<CardContent className="space-y-3">
							<div>
								<p className="font-semibold text-[#1a1a2e] text-lg">
									{bk.property.name}
								</p>
								<p className="text-muted-foreground text-sm">
									{bk.property.address}, {bk.property.city}
								</p>
							</div>
							<Separator />
							<div className="grid grid-cols-2 gap-4 text-sm">
								<div>
									<p className="text-muted-foreground text-xs">Slot Number</p>
									<p className="font-semibold">{bk.slot.slotNumber}</p>
								</div>
								<div>
									<p className="text-muted-foreground text-xs">Slot Type</p>
									<p className="font-semibold capitalize">{bk.slot.slotType}</p>
								</div>
							</div>
						</CardContent>
					</Card>

					<Card className="border-black/[0.07] bg-white">
						<CardHeader className="pb-2">
							<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
								<CalendarIcon className="h-4 w-4" /> Timing
							</CardTitle>
						</CardHeader>
						<CardContent className="grid grid-cols-2 gap-4 text-sm">
							<div>
								<p className="text-muted-foreground text-xs">Check-In</p>
								<p className="font-semibold">
									{new Date(bk.checkIn).toLocaleString("en-IN", {
										dateStyle: "medium",
										timeStyle: "short",
									})}
								</p>
							</div>
							<div>
								<p className="text-muted-foreground text-xs">Check-Out</p>
								<p className="font-semibold">
									{new Date(bk.checkOut).toLocaleString("en-IN", {
										dateStyle: "medium",
										timeStyle: "short",
									})}
								</p>
							</div>
							<div>
								<p className="text-muted-foreground text-xs">Duration</p>
								<p className="font-semibold">{bk.totalHours}h</p>
							</div>
							{bk.actualCheckOut && (
								<div>
									<p className="text-muted-foreground text-xs">
										Actual Check-Out
									</p>
									<p className="font-semibold">
										{new Date(bk.actualCheckOut).toLocaleString("en-IN", {
											dateStyle: "medium",
											timeStyle: "short",
										})}
									</p>
								</div>
							)}
						</CardContent>
					</Card>
				</div>

				{/* PAYMENT SIDEBAR */}
				<div className="space-y-4">
					<Card className="border-black/[0.07] bg-white">
						<CardHeader className="pb-2">
							<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
								<WalletIcon className="h-4 w-4" /> Payment
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3">
							<div className="space-y-2 text-sm">
								<div className="flex justify-between">
									<span className="text-muted-foreground">Base Amount</span>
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
									<span className="text-[#1a3c5e] text-lg">
										₹{Number(bk.totalAmount).toLocaleString()}
									</span>
								</div>
							</div>

							{bk.payment && (
								<div className="rounded-lg bg-[#f0f4f8] p-3 text-sm">
									<p className="text-muted-foreground text-xs">
										Payment Status
									</p>
									<Badge
										className={`mt-1 border-0 capitalize ${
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
											Ref: {bk.payment.transactionRef}
										</p>
									)}
								</div>
							)}

							{canPay && (
								<div className="space-y-2">
									<Select onValueChange={setPayMethod} value={payMethod}>
										<SelectTrigger>
											<SelectValue placeholder="Payment method" />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="upi">UPI</SelectItem>
											<SelectItem value="credit_card">Credit Card</SelectItem>
											<SelectItem value="debit_card">Debit Card</SelectItem>
											<SelectItem value="wallet">Wallet</SelectItem>
										</SelectContent>
									</Select>
									<Button
										className="w-full bg-[#1a3c5e] text-white hover:bg-[#2a5a8a]"
										disabled={paying}
										onClick={() =>
											makePayment({
												bookingId: bk.id,
												method: payMethod as
													| "upi"
													| "credit_card"
													| "debit_card"
													| "wallet"
													| "other",
											})
										}
									>
										{paying ? (
											<Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
										) : (
											<WalletIcon className="mr-2 h-4 w-4" />
										)}
										Pay ₹{Number(bk.totalAmount).toLocaleString()}
									</Button>
								</div>
							)}
						</CardContent>
					</Card>

					{/* ACTIONS */}
					<div className="space-y-2">
						{canCheckOut && (
							<Button
								className="w-full bg-green-600 text-white hover:bg-green-700"
								disabled={completing}
								onClick={() => completeBooking({ id: bk.id })}
							>
								{completing ? (
									<Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
								) : (
									<CarIcon className="mr-2 h-4 w-4" />
								)}
								Check Out
							</Button>
						)}
						{canCancel && (
							<Button
								className="w-full border-red-200 text-red-500 hover:bg-red-50"
								disabled={cancelling}
								onClick={() => cancelBooking({ id: bk.id })}
								variant="outline"
							>
								{cancelling ? (
									<Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
								) : (
									"Cancel Booking"
								)}
							</Button>
						)}
					</div>
				</div>
			</div>
		</div>
	);
}
