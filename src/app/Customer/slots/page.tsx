"use client";
import { CarIcon, Loader2Icon, MapPinIcon, SearchIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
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
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

const SLOT_TYPE_COLORS: Record<string, string> = {
	covered: "bg-blue-50 text-blue-700",
	uncovered: "bg-gray-50 text-gray-600",
	reserved: "bg-purple-50 text-purple-700",
};

export default function CustomerSlotsPage() {
	const router = useRouter();
	const [city, setCity] = useState("");
	const [area, setArea] = useState("");
	const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(
		null,
	);
	const [bookingDialog, setBookingDialog] = useState<{
		open: boolean;
		slotId: string;
		slotNumber: string;
		pricePerHour: string;
	}>({ open: false, slotId: "", slotNumber: "", pricePerHour: "" });
	const [checkIn, setCheckIn] = useState("");
	const [checkOut, setCheckOut] = useState("");

	const { data: properties, isLoading } = api.slot.searchProperties.useQuery(
		{ city: city || undefined, area: area || undefined },
		{ enabled: true },
	);

	const { data: availableSlots, isLoading: slotsLoading } =
		api.slot.getAvailableSlots.useQuery(
			{ propertyId: selectedPropertyId ?? "" },
			{ enabled: !!selectedPropertyId },
		);

	const { data: vehicles } = api.profile.getVehicles.useQuery();
	const [selectedVehicleId, setSelectedVehicleId] = useState("none");

	const utils = api.useUtils();
	const { mutate: createBooking, isPending: booking } =
		api.booking.create.useMutation({
			onSuccess: (data) => {
				toast.success(`Booking ${data.bookingRef} created!`);
				setBookingDialog({
					open: false,
					slotId: "",
					slotNumber: "",
					pricePerHour: "",
				});
				void utils.booking.getMyBookings.invalidate();
				router.push(`/Customer/bookings/${data.bookingId}`);
			},
			onError: (e) => toast.error(e.message),
		});

	function handleBook() {
		if (!checkIn || !checkOut) {
			toast.error("Please select check-in and check-out times");
			return;
		}
		createBooking({
			slotId: bookingDialog.slotId,
			checkIn: new Date(checkIn),
			checkOut: new Date(checkOut),
			vehicleId: selectedVehicleId !== "none" ? selectedVehicleId : undefined,
		});
	}

	const totalCost =
		checkIn && checkOut && bookingDialog.pricePerHour
			? (
					((new Date(checkOut).getTime() - new Date(checkIn).getTime()) /
						(1000 * 60 * 60)) *
					Number(bookingDialog.pricePerHour)
				).toFixed(2)
			: null;

	return (
		<div className="w-full space-y-6">
			<div>
				<h1 className="font-bold text-3xl text-[#1a3c5e]">Find Parking</h1>
				<p className="mt-1 text-muted-foreground text-sm">
					Search and book parking slots near you
				</p>
			</div>

			{/* SEARCH */}
			<Card className="border-black/[0.07] bg-white">
				<CardContent className="p-5">
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<div className="space-y-1.5">
							<Label>City</Label>
							<div className="relative">
								<SearchIcon className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
								<Input
									className="pl-9"
									onChange={(e) => setCity(e.target.value)}
									placeholder="e.g. Bangalore"
									value={city}
								/>
							</div>
						</div>
						<div className="space-y-1.5">
							<Label>Area / Landmark</Label>
							<div className="relative">
								<MapPinIcon className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
								<Input
									className="pl-9"
									onChange={(e) => setArea(e.target.value)}
									placeholder="e.g. Koramangala"
									value={area}
								/>
							</div>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* RESULTS */}
			{isLoading ? (
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{[1, 2, 3].map((i) => (
						<Skeleton className="h-40 rounded-xl" key={i} />
					))}
				</div>
			) : !properties?.length ? (
				<Card className="border-black/[0.07] bg-white">
					<CardContent className="py-16 text-center">
						<MapPinIcon className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
						<p className="text-muted-foreground text-sm">
							No parking properties found
						</p>
					</CardContent>
				</Card>
			) : (
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{properties.map((prop) => {
						const availableCount = prop.slots.filter(
							(s) => s.status === "available",
						).length;
						return (
							<Card
								className={`cursor-pointer border-2 bg-white transition hover:-translate-y-0.5 hover:shadow-md ${
									selectedPropertyId === prop.id
										? "border-[#1a3c5e]"
										: "border-black/[0.07]"
								}`}
								key={prop.id}
								onClick={() =>
									setSelectedPropertyId(
										selectedPropertyId === prop.id ? null : prop.id,
									)
								}
							>
								<CardContent className="p-5">
									<div className="mb-3 flex items-start justify-between">
										<div>
											<p className="font-semibold text-[#1a1a2e]">
												{prop.name}
											</p>
											<p className="mt-0.5 flex items-center gap-1 text-muted-foreground text-xs">
												<MapPinIcon className="h-3 w-3" />
												{prop.city}
												{prop.area ? `, ${prop.area}` : ""}
											</p>
										</div>
										<Badge
											className={`border-0 ${availableCount > 0 ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}
										>
											{availableCount > 0
												? `${availableCount} available`
												: "Full"}
										</Badge>
									</div>
									<p className="mb-3 text-muted-foreground text-xs">
										{prop.address}
									</p>
									{prop.facilities && (
										<p className="text-muted-foreground text-xs">
											🏢 {prop.facilities}
										</p>
									)}
									<p className="mt-3 font-medium text-[#1a3c5e] text-xs">
										{selectedPropertyId === prop.id
											? "▲ Hide slots"
											: "▼ View slots"}
									</p>
								</CardContent>
							</Card>
						);
					})}
				</div>
			)}

			{/* SLOTS PANEL */}
			{selectedPropertyId && (
				<Card className="border-black/[0.07] bg-white">
					<CardHeader className="pb-3">
						<CardTitle className="font-semibold text-[#1a1a2e] text-base">
							Available Slots
						</CardTitle>
					</CardHeader>
					<CardContent>
						{slotsLoading ? (
							<div className="space-y-2">
								{[1, 2, 3].map((i) => (
									<Skeleton className="h-14 rounded-lg" key={i} />
								))}
							</div>
						) : !availableSlots?.length ? (
							<p className="py-6 text-center text-muted-foreground text-sm">
								No available slots right now
							</p>
						) : (
							<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
								{availableSlots.map((slot) => (
									<div
										className="flex items-center justify-between rounded-lg border border-black/[0.05] bg-[#f0f4f8] px-4 py-3"
										key={slot.id}
									>
										<div>
											<p className="font-medium text-[#1a1a2e]">
												Slot {slot.slotNumber}
											</p>
											<div className="mt-1 flex items-center gap-2">
												<Badge
													className={`border-0 text-[10px] ${SLOT_TYPE_COLORS[slot.slotType] ?? ""}`}
												>
													{slot.slotType}
												</Badge>
												{slot.isPremium && (
													<Badge className="border-0 bg-amber-50 text-[10px] text-amber-700">
														Premium
													</Badge>
												)}
											</div>
											<p className="mt-1 text-muted-foreground text-xs">
												₹{slot.pricePerHour}/hr
												{slot.pricePerDay ? ` · ₹${slot.pricePerDay}/day` : ""}
											</p>
										</div>
										<Button
											className="bg-[#1a3c5e] text-white hover:bg-[#2a5a8a]"
											onClick={() =>
												setBookingDialog({
													open: true,
													slotId: slot.id,
													slotNumber: slot.slotNumber,
													pricePerHour: slot.pricePerHour,
												})
											}
											size="sm"
										>
											Book
										</Button>
									</div>
								))}
							</div>
						)}
					</CardContent>
				</Card>
			)}

			{/* BOOKING DIALOG */}
			<Dialog
				onOpenChange={(o) => setBookingDialog((p) => ({ ...p, open: o }))}
				open={bookingDialog.open}
			>
				<DialogContent className="sm:max-w-md">
					<DialogHeader>
						<DialogTitle>Book Slot {bookingDialog.slotNumber}</DialogTitle>
					</DialogHeader>
					<div className="space-y-4">
						<div className="grid grid-cols-2 gap-3">
							<div className="space-y-1.5">
								<Label>Check-In</Label>
								<Input
									onChange={(e) => setCheckIn(e.target.value)}
									type="datetime-local"
									value={checkIn}
								/>
							</div>
							<div className="space-y-1.5">
								<Label>Check-Out</Label>
								<Input
									onChange={(e) => setCheckOut(e.target.value)}
									type="datetime-local"
									value={checkOut}
								/>
							</div>
						</div>

						{vehicles && vehicles.length > 0 && (
							<div className="space-y-1.5">
								<Label>Vehicle (optional)</Label>
								<Select
									onValueChange={setSelectedVehicleId}
									value={selectedVehicleId}
								>
									<SelectTrigger>
										<SelectValue placeholder="Select vehicle" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="none">No vehicle selected</SelectItem>
										{vehicles.map((v) => (
											<SelectItem key={v.id} value={v.id}>
												{v.registrationNumber}
												{v.label ? ` (${v.label})` : ""}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
						)}

						{totalCost && Number(totalCost) > 0 && (
							<div className="rounded-lg bg-[#f0f4f8] p-4">
								<div className="flex items-center justify-between">
									<span className="text-muted-foreground text-sm">Rate</span>
									<span className="font-medium text-sm">
										₹{bookingDialog.pricePerHour}/hr
									</span>
								</div>
								<div className="mt-2 flex items-center justify-between border-black/[0.06] border-t pt-2">
									<span className="font-semibold text-[#1a1a2e]">Total</span>
									<span className="font-bold text-[#1a3c5e] text-lg">
										₹{totalCost}
									</span>
								</div>
							</div>
						)}

						<Button
							className="w-full bg-[#1a3c5e] text-white hover:bg-[#2a5a8a]"
							disabled={booking}
							onClick={handleBook}
						>
							{booking ? (
								<>
									<Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
									Booking...
								</>
							) : (
								<>
									<CarIcon className="mr-2 h-4 w-4" />
									Confirm Booking
								</>
							)}
						</Button>
					</div>
				</DialogContent>
			</Dialog>
		</div>
	);
}
