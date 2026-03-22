"use client";
import { ReceiptIcon, WalletIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

const STATUS_COLORS: Record<string, string> = {
	pending: "bg-yellow-50 text-yellow-700",
	confirmed: "bg-green-50 text-green-700",
	failed: "bg-red-50 text-red-600",
	refunded: "bg-blue-50 text-blue-700",
};

const METHOD_LABELS: Record<string, string> = {
	upi: "UPI",
	credit_card: "Credit Card",
	debit_card: "Debit Card",
	wallet: "Wallet",
	other: "Other",
};

export default function CustomerPaymentsPage() {
	const { data: payments, isLoading } = api.payment.getMyPayments.useQuery();

	const totalPaid =
		payments
			?.filter((p) => p.status === "confirmed")
			.reduce((sum, p) => sum + Number(p.amount), 0) ?? 0;

	const totalRefunded =
		payments
			?.filter((p) => p.status === "refunded")
			.reduce((sum, p) => sum + Number(p.amount), 0) ?? 0;

	return (
		<div className="w-full space-y-6">
			<div>
				<h1 className="font-bold text-3xl text-[#1a3c5e]">Payments</h1>
				<p className="mt-1 text-muted-foreground text-sm">
					Your payment history and receipts
				</p>
			</div>

			{/* SUMMARY */}
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
				{[
					{
						label: "Total Paid",
						value: `₹${totalPaid.toLocaleString()}`,
						color: "text-green-600",
						bg: "bg-green-50",
					},
					{
						label: "Total Refunded",
						value: `₹${totalRefunded.toLocaleString()}`,
						color: "text-blue-600",
						bg: "bg-blue-50",
					},
					{
						label: "Transactions",
						value: payments?.length ?? 0,
						color: "text-[#1a3c5e]",
						bg: "bg-[#1a3c5e]/10",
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

			{/* LIST */}
			<Card className="border-black/[0.07] bg-white">
				<CardHeader className="pb-3">
					<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
						<ReceiptIcon className="h-4 w-4" /> Transaction History
					</CardTitle>
				</CardHeader>
				<CardContent>
					{isLoading ? (
						<div className="space-y-3">
							{[1, 2, 3].map((i) => (
								<Skeleton className="h-16 rounded-lg" key={i} />
							))}
						</div>
					) : !payments?.length ? (
						<div className="py-12 text-center">
							<WalletIcon className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
							<p className="text-muted-foreground text-sm">
								No payment history yet
							</p>
						</div>
					) : (
						<div className="space-y-3">
							{payments.map((p) => (
								<div
									className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-black/[0.05] bg-[#f0f4f8] px-4 py-3"
									key={p.id}
								>
									<div>
										<p className="font-medium text-[#1a1a2e]">
											{p.booking.property.name}
										</p>
										<p className="text-muted-foreground text-xs">
											Slot {p.booking.slot.slotNumber} ·{" "}
											{METHOD_LABELS[p.method] ?? p.method}
										</p>
										<p className="text-muted-foreground text-xs">
											{p.transactionRef}
										</p>
										<p className="text-muted-foreground text-xs">
											{new Date(p.createdAt).toLocaleString("en-IN", {
												dateStyle: "medium",
												timeStyle: "short",
											})}
										</p>
									</div>
									<div className="flex flex-col items-end gap-1">
										<p className="font-bold text-[#1a3c5e] text-base">
											₹{Number(p.amount).toLocaleString()}
										</p>
										<Badge
											className={`border-0 capitalize ${STATUS_COLORS[p.status] ?? ""}`}
										>
											{p.status}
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
