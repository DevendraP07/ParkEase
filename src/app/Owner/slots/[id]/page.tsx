"use client";
import {
	ArrowLeftIcon,
	CalendarIcon,
	MapPinIcon,
	ParkingSquareIcon,
	TagIcon,
} from "lucide-react";
import Link from "next/link";
import { use } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

const SLOT_STATUS_COLORS: Record<string, string> = {
	available: "bg-green-50 text-green-700",
	booked: "bg-blue-50 text-blue-700",
	maintenance: "bg-amber-50 text-amber-700",
	occupied: "bg-red-50 text-red-600",
};

const _BOOKING_STATUS_COLORS: Record<string, string> = {
	pending: "bg-yellow-50 text-yellow-700",
	confirmed: "bg-blue-50 text-blue-700",
	completed: "bg-green-50 text-green-700",
	cancelled: "bg-gray-50 text-gray-600",
	overstay: "bg-red-50 text-red-600",
};

export default function OwnerSlotDetailPage({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const { id } = use(params);
	const { data: property, isLoading } = api.slot.getPropertyById.useQuery({
		id,
	});

	if (isLoading) {
		return (
			<div className="w-full space-y-4">
				<Skeleton className="h-8 w-48" />
				<Skeleton className="h-64 rounded-xl" />
			</div>
		);
	}

	if (!property) {
		return <p className="text-muted-foreground">Property not found</p>;
	}

	const availableCount =
		property.slots?.filter((s) => s.status === "available").length ?? 0;
	const totalCount = property.slots?.length ?? 0;

	return (
		<div className="w-full space-y-6">
			<div className="flex items-center gap-3">
				<Button asChild className="border-black/10" size="sm" variant="outline">
					<Link href="/Owner/slots">
						<ArrowLeftIcon className="mr-1 h-4 w-4" /> Back
					</Link>
				</Button>
				<div>
					<h1 className="font-bold text-2xl text-[#1a3c5e]">{property.name}</h1>
					<p className="flex items-center gap-1 text-muted-foreground text-sm">
						<MapPinIcon className="h-3 w-3" />
						{property.address}, {property.city}
					</p>
				</div>
			</div>

			<div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
				{/* PROPERTY INFO */}
				<Card className="border-black/[0.07] bg-white">
					<CardHeader className="pb-2">
						<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
							<ParkingSquareIcon className="h-4 w-4" /> Property Info
						</CardTitle>
					</CardHeader>
					<CardContent className="space-y-3 text-sm">
						<div className="grid grid-cols-2 gap-3">
							<div className="rounded-lg bg-[#f0f4f8] p-3 text-center">
								<p className="font-bold text-2xl text-green-600">
									{availableCount}
								</p>
								<p className="text-muted-foreground text-xs">Available</p>
							</div>
							<div className="rounded-lg bg-[#f0f4f8] p-3 text-center">
								<p className="font-bold text-2xl text-[#1a3c5e]">
									{totalCount}
								</p>
								<p className="text-muted-foreground text-xs">Total</p>
							</div>
						</div>
						<Separator />
						{[
							{ label: "City", value: property.city },
							{ label: "Area", value: property.area ?? "—" },
							{ label: "Landmark", value: property.landmark ?? "—" },
							{ label: "Facilities", value: property.facilities ?? "—" },
						].map((f) => (
							<div key={f.label}>
								<p className="text-muted-foreground text-xs">{f.label}</p>
								<p className="font-medium text-[#1a1a2e]">{f.value}</p>
							</div>
						))}
					</CardContent>
				</Card>

				{/* SLOTS LIST */}
				<div className="space-y-4 lg:col-span-2">
					<Card className="border-black/[0.07] bg-white">
						<CardHeader className="pb-2">
							<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
								<TagIcon className="h-4 w-4" /> Slots
							</CardTitle>
						</CardHeader>
						<CardContent>
							{!property.slots?.length ? (
								<p className="py-6 text-center text-muted-foreground text-sm">
									No slots in this property
								</p>
							) : (
								<div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
									{property.slots.map((slot) => (
										<div
											className="rounded-lg border border-black/[0.05] bg-[#f0f4f8] p-3"
											key={slot.id}
										>
											<div className="flex items-center justify-between">
												<p className="font-semibold text-[#1a1a2e]">
													{slot.slotNumber}
												</p>
												<Badge
													className={`border-0 text-[10px] capitalize ${SLOT_STATUS_COLORS[slot.status] ?? ""}`}
												>
													{slot.status}
												</Badge>
											</div>
											<p className="mt-1 text-muted-foreground text-xs capitalize">
												{slot.slotType}
												{slot.isPremium ? " · Premium" : ""}
												{slot.isHandicapAccessible ? " · ♿" : ""}
											</p>
											<p className="mt-1 font-medium text-[#1a3c5e] text-xs">
												₹{slot.pricePerHour}/hr
												{slot.pricePerDay ? ` · ₹${slot.pricePerDay}/day` : ""}
											</p>
										</div>
									))}
								</div>
							)}
						</CardContent>
					</Card>

					{/* PRICING RULES */}
					{property.pricingRules && property.pricingRules.length > 0 && (
						<Card className="border-black/[0.07] bg-white">
							<CardHeader className="pb-2">
								<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
									<CalendarIcon className="h-4 w-4" /> Active Pricing Rules
								</CardTitle>
							</CardHeader>
							<CardContent>
								<div className="space-y-2">
									{property.pricingRules.map((rule) => (
										<div
											className="flex items-center justify-between rounded-lg border border-black/[0.05] bg-[#f0f4f8] px-3 py-2"
											key={rule.id}
										>
											<div>
												<p className="font-medium text-[#1a1a2e] text-sm">
													{rule.label}
												</p>
												<p className="text-muted-foreground text-xs">
													{rule.discountPercent
														? `${rule.discountPercent}% off`
														: rule.discountFlat
															? `₹${rule.discountFlat} off`
															: rule.peakPriceMultiplier
																? `${rule.peakPriceMultiplier}x peak`
																: ""}
												</p>
											</div>
											<Badge
												className={`border-0 ${rule.isActive ? "bg-green-50 text-green-700" : "bg-gray-50 text-gray-500"}`}
											>
												{rule.isActive ? "Active" : "Inactive"}
											</Badge>
										</div>
									))}
								</div>
							</CardContent>
						</Card>
					)}
				</div>
			</div>
		</div>
	);
}
