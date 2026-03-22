"use client";
import {
	CarIcon,
	Loader2Icon,
	SearchIcon,
	ShieldOffIcon,
	UsersIcon,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

export default function OwnerCustomersPage() {
	const utils = api.useUtils();
	const [search, setSearch] = useState("");
	const [blockOpen, setBlockOpen] = useState(false);
	const [blockTarget, setBlockTarget] = useState<{
		id: string;
		name: string;
	} | null>(null);
	const [blockReason, setBlockReason] = useState("");

	const { data: customers, isLoading } = api.customer.getMyCustomers.useQuery();

	const { mutate: blockCustomer, isPending: blocking } =
		api.customer.blockCustomer.useMutation({
			onSuccess: () => {
				toast.success(`${blockTarget?.name} has been flagged`);
				setBlockOpen(false);
				setBlockReason("");
				setBlockTarget(null);
				void utils.customer.getMyCustomers.invalidate();
			},
			onError: (e) => toast.error(e.message),
		});

	const filtered = customers?.filter(
		(c) =>
			c.name.toLowerCase().includes(search.toLowerCase()) ||
			c.email.toLowerCase().includes(search.toLowerCase()),
	);

	return (
		<div className="w-full space-y-6">
			<div>
				<h1 className="font-bold text-3xl text-[#1a3c5e]">Customers</h1>
				<p className="mt-1 text-muted-foreground text-sm">
					View and manage customers who booked your slots
				</p>
			</div>

			{/* SEARCH */}
			<div className="relative">
				<SearchIcon className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
				<Input
					className="bg-white pl-9"
					onChange={(e) => setSearch(e.target.value)}
					placeholder="Search by name or email..."
					value={search}
				/>
			</div>

			<Card className="border-black/[0.07] bg-white">
				<CardHeader className="pb-3">
					<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
						<UsersIcon className="h-4 w-4" /> All Customers
						{customers && (
							<span className="ml-auto font-normal text-muted-foreground text-sm">
								{customers.length} total
							</span>
						)}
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
							<UsersIcon className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
							<p className="text-muted-foreground text-sm">No customers yet</p>
						</div>
					) : (
						<div className="space-y-3">
							{filtered.map((customer) => (
								<div
									className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-black/[0.05] bg-[#f0f4f8] px-4 py-3"
									key={customer.id}
								>
									<div>
										<p className="font-medium text-[#1a1a2e]">
											{customer.name}
										</p>
										<p className="text-muted-foreground text-xs">
											{customer.email}
											{customer.phone ? ` · ${customer.phone}` : ""}
										</p>
										{customer.registrationNumber && (
											<p className="flex items-center gap-1 text-muted-foreground text-xs">
												<CarIcon className="h-3 w-3" />
												{customer.registrationNumber}
												{customer.vehicleType
													? ` · ${customer.vehicleType.replace("_", " ")}`
													: ""}
											</p>
										)}
										<p className="text-muted-foreground text-xs">
											{customer.totalBookings} booking
											{customer.totalBookings !== 1 ? "s" : ""} · Last:{" "}
											{new Date(customer.lastBooking).toLocaleDateString(
												"en-IN",
											)}
										</p>
									</div>
									<Button
										className="border-red-200 text-red-500 hover:bg-red-50"
										onClick={() => {
											setBlockTarget({ id: customer.id, name: customer.name });
											setBlockOpen(true);
										}}
										size="sm"
										variant="outline"
									>
										<ShieldOffIcon className="mr-1.5 h-3 w-3" /> Flag
									</Button>
								</div>
							))}
						</div>
					)}
				</CardContent>
			</Card>

			{/* BLOCK DIALOG */}
			<Dialog onOpenChange={setBlockOpen} open={blockOpen}>
				<DialogContent className="sm:max-w-sm">
					<DialogHeader>
						<DialogTitle>Flag Customer</DialogTitle>
					</DialogHeader>
					<div className="space-y-4">
						<p className="text-muted-foreground text-sm">
							You are about to flag{" "}
							<span className="font-semibold text-[#1a1a2e]">
								{blockTarget?.name}
							</span>{" "}
							for misuse. This will notify the admin for review.
						</p>
						<div className="space-y-1.5">
							<Label>Reason</Label>
							<Input
								onChange={(e) => setBlockReason(e.target.value)}
								placeholder="e.g. No-show, misuse, fraudulent booking"
								value={blockReason}
							/>
						</div>
						<Button
							className="w-full bg-red-500 text-white hover:bg-red-600"
							disabled={blocking || !blockReason || !blockTarget}
							onClick={() => {
								if (!blockTarget) return;
								blockCustomer({
									customerId: blockTarget.id,
									reason: blockReason,
								});
							}}
						>
							{blocking ? (
								<Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
							) : (
								<ShieldOffIcon className="mr-2 h-4 w-4" />
							)}
							Flag Customer
						</Button>
					</div>
				</DialogContent>
			</Dialog>
		</div>
	);
}
