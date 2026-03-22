"use client";
import {
	BuildingIcon,
	Loader2Icon,
	ParkingSquareIcon,
	Pencil,
	PlusIcon,
	Trash2Icon,
} from "lucide-react";
import Link from "next/link";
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
	DialogTrigger,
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api } from "@/trpc/react";

const SLOT_STATUS_COLORS: Record<string, string> = {
	available: "bg-green-50 text-green-700",
	booked: "bg-blue-50 text-blue-700",
	maintenance: "bg-amber-50 text-amber-700",
	occupied: "bg-red-50 text-red-600",
};

export default function OwnerSlotsPage() {
	const utils = api.useUtils();

	// Property dialog
	const [propOpen, setPropOpen] = useState(false);
	const [propForm, setPropForm] = useState({
		name: "",
		address: "",
		city: "",
		area: "",
		landmark: "",
		totalSlots: "",
		facilities: "",
	});

	// Slot dialog
	const [slotOpen, setSlotOpen] = useState(false);
	const [selectedPropId, setSelectedPropId] = useState("none");
	const [slotForm, setSlotForm] = useState({
		slotNumber: "",
		slotType: "uncovered" as "covered" | "uncovered" | "reserved",
		pricePerHour: "",
		pricePerDay: "",
		isPremium: false,
		isHandicapAccessible: false,
		vehicleType: "none" as
			| "two_wheeler"
			| "four_wheeler"
			| "heavy_vehicle"
			| "none",
	});

	// Edit slot status dialog
	const [editSlotOpen, setEditSlotOpen] = useState(false);
	const [editSlot, setEditSlot] = useState<{
		id: string;
		slotNumber: string;
		status: string;
		pricePerHour: string;
	} | null>(null);

	const [activeTab, setActiveTab] = useState("all");

	const { data: properties, isLoading } = api.slot.getMyProperties.useQuery();

	const { mutate: addProperty, isPending: addingProp } =
		api.slot.addProperty.useMutation({
			onSuccess: () => {
				toast.success("Property added");
				setPropOpen(false);
				setPropForm({
					name: "",
					address: "",
					city: "",
					area: "",
					landmark: "",
					totalSlots: "",
					facilities: "",
				});
				void utils.slot.getMyProperties.invalidate();
			},
			onError: (e) => toast.error(e.message),
		});

	const { mutate: addSlot, isPending: addingSlot } =
		api.slot.addSlot.useMutation({
			onSuccess: () => {
				toast.success("Slot added");
				setSlotOpen(false);
				setSlotForm({
					slotNumber: "",
					slotType: "uncovered",
					pricePerHour: "",
					pricePerDay: "",
					isPremium: false,
					isHandicapAccessible: false,
					vehicleType: "none",
				});
				void utils.slot.getMyProperties.invalidate();
			},
			onError: (e) => toast.error(e.message),
		});

	const { mutate: updateSlot, isPending: updatingSlot } =
		api.slot.updateSlot.useMutation({
			onSuccess: () => {
				toast.success("Slot updated");
				setEditSlotOpen(false);
				void utils.slot.getMyProperties.invalidate();
			},
			onError: (e) => toast.error(e.message),
		});

	const { mutate: deleteSlot } = api.slot.deleteSlot.useMutation({
		onSuccess: () => {
			toast.success("Slot deleted");
			void utils.slot.getMyProperties.invalidate();
		},
		onError: (e) => toast.error(e.message),
	});

	const allSlots = properties?.flatMap((p) =>
		(p.slots ?? []).map((s) => ({ ...s, propertyName: p.name })),
	);

	const filteredSlots = allSlots?.filter((s) => {
		if (activeTab === "all") return true;
		return s.status === activeTab;
	});

	return (
		<div className="w-full space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="font-bold text-3xl text-[#1a3c5e]">Parking Slots</h1>
					<p className="mt-1 text-muted-foreground text-sm">
						Manage your properties and slots
					</p>
				</div>
				<div className="flex gap-2">
					{/* Add Property */}
					<Dialog onOpenChange={setPropOpen} open={propOpen}>
						<DialogTrigger asChild>
							<Button
								className="border-black/10 text-[#1a3c5e]"
								size="sm"
								variant="outline"
							>
								<BuildingIcon className="mr-2 h-4 w-4" /> Add Property
							</Button>
						</DialogTrigger>
						<DialogContent className="sm:max-w-lg">
							<DialogHeader>
								<DialogTitle>Add Parking Property</DialogTitle>
							</DialogHeader>
							<div className="space-y-4">
								<div className="grid grid-cols-2 gap-3">
									<div className="space-y-1.5">
										<Label>Property Name</Label>
										<Input
											onChange={(e) =>
												setPropForm((p) => ({ ...p, name: e.target.value }))
											}
											placeholder="Phoenix Mall Parking"
											value={propForm.name}
										/>
									</div>
									<div className="space-y-1.5">
										<Label>City</Label>
										<Input
											onChange={(e) =>
												setPropForm((p) => ({ ...p, city: e.target.value }))
											}
											placeholder="Bangalore"
											value={propForm.city}
										/>
									</div>
								</div>
								<div className="space-y-1.5">
									<Label>Address</Label>
									<Input
										onChange={(e) =>
											setPropForm((p) => ({ ...p, address: e.target.value }))
										}
										placeholder="Full address"
										value={propForm.address}
									/>
								</div>
								<div className="grid grid-cols-2 gap-3">
									<div className="space-y-1.5">
										<Label>Area</Label>
										<Input
											onChange={(e) =>
												setPropForm((p) => ({ ...p, area: e.target.value }))
											}
											placeholder="Koramangala"
											value={propForm.area}
										/>
									</div>
									<div className="space-y-1.5">
										<Label>Total Slots</Label>
										<Input
											onChange={(e) =>
												setPropForm((p) => ({
													...p,
													totalSlots: e.target.value,
												}))
											}
											placeholder="50"
											type="number"
											value={propForm.totalSlots}
										/>
									</div>
								</div>
								<div className="space-y-1.5">
									<Label>Facilities (optional)</Label>
									<Input
										onChange={(e) =>
											setPropForm((p) => ({ ...p, facilities: e.target.value }))
										}
										placeholder="CCTV, 24/7, EV Charging"
										value={propForm.facilities}
									/>
								</div>
								<Button
									className="w-full bg-[#1a3c5e] text-white hover:bg-[#2a5a8a]"
									disabled={
										addingProp ||
										!propForm.name ||
										!propForm.city ||
										!propForm.address ||
										!propForm.totalSlots
									}
									onClick={() =>
										addProperty({
											name: propForm.name,
											address: propForm.address,
											city: propForm.city,
											area: propForm.area || undefined,
											landmark: propForm.landmark || undefined,
											totalSlots: Number(propForm.totalSlots),
											facilities: propForm.facilities || undefined,
										})
									}
								>
									{addingProp ? (
										<Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
									) : (
										"Add Property"
									)}
								</Button>
							</div>
						</DialogContent>
					</Dialog>

					{/* Add Slot */}
					<Dialog onOpenChange={setSlotOpen} open={slotOpen}>
						<DialogTrigger asChild>
							<Button
								className="bg-[#1a3c5e] text-white hover:bg-[#2a5a8a]"
								size="sm"
							>
								<PlusIcon className="mr-2 h-4 w-4" /> Add Slot
							</Button>
						</DialogTrigger>
						<DialogContent className="sm:max-w-lg">
							<DialogHeader>
								<DialogTitle>Add Parking Slot</DialogTitle>
							</DialogHeader>
							<div className="space-y-4">
								<div className="space-y-1.5">
									<Label>Property</Label>
									<Select
										onValueChange={setSelectedPropId}
										value={selectedPropId}
									>
										<SelectTrigger>
											<SelectValue placeholder="Select property" />
										</SelectTrigger>
										<SelectContent>
											<SelectItem disabled value="none">
												Select property
											</SelectItem>
											{properties?.map((p) => (
												<SelectItem key={p.id} value={p.id}>
													{p.name}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</div>
								<div className="grid grid-cols-2 gap-3">
									<div className="space-y-1.5">
										<Label>Slot Number</Label>
										<Input
											onChange={(e) =>
												setSlotForm((p) => ({
													...p,
													slotNumber: e.target.value,
												}))
											}
											placeholder="A-01"
											value={slotForm.slotNumber}
										/>
									</div>
									<div className="space-y-1.5">
										<Label>Type</Label>
										<Select
											onValueChange={(v) =>
												setSlotForm((p) => ({
													...p,
													slotType: v as typeof slotForm.slotType,
												}))
											}
											value={slotForm.slotType}
										>
											<SelectTrigger>
												<SelectValue />
											</SelectTrigger>
											<SelectContent>
												<SelectItem value="covered">Covered</SelectItem>
												<SelectItem value="uncovered">Uncovered</SelectItem>
												<SelectItem value="reserved">Reserved</SelectItem>
											</SelectContent>
										</Select>
									</div>
								</div>
								<div className="grid grid-cols-2 gap-3">
									<div className="space-y-1.5">
										<Label>Price/Hour (₹)</Label>
										<Input
											onChange={(e) =>
												setSlotForm((p) => ({
													...p,
													pricePerHour: e.target.value,
												}))
											}
											placeholder="40"
											type="number"
											value={slotForm.pricePerHour}
										/>
									</div>
									<div className="space-y-1.5">
										<Label>Price/Day (₹) optional</Label>
										<Input
											onChange={(e) =>
												setSlotForm((p) => ({
													...p,
													pricePerDay: e.target.value,
												}))
											}
											placeholder="300"
											type="number"
											value={slotForm.pricePerDay}
										/>
									</div>
								</div>
								<div className="space-y-1.5">
									<Label>Vehicle Type (optional)</Label>
									<Select
										onValueChange={(v) =>
											setSlotForm((p) => ({
												...p,
												vehicleType: v as typeof slotForm.vehicleType,
											}))
										}
										value={slotForm.vehicleType}
									>
										<SelectTrigger>
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="none">All vehicles</SelectItem>
											<SelectItem value="two_wheeler">Two Wheeler</SelectItem>
											<SelectItem value="four_wheeler">Four Wheeler</SelectItem>
											<SelectItem value="heavy_vehicle">
												Heavy Vehicle
											</SelectItem>
										</SelectContent>
									</Select>
								</div>
								<div className="flex gap-4 text-sm">
									<label className="flex cursor-pointer items-center gap-2">
										<input
											checked={slotForm.isPremium}
											className="rounded"
											onChange={(e) =>
												setSlotForm((p) => ({
													...p,
													isPremium: e.target.checked,
												}))
											}
											type="checkbox"
										/>
										Premium
									</label>
									<label className="flex cursor-pointer items-center gap-2">
										<input
											checked={slotForm.isHandicapAccessible}
											className="rounded"
											onChange={(e) =>
												setSlotForm((p) => ({
													...p,
													isHandicapAccessible: e.target.checked,
												}))
											}
											type="checkbox"
										/>
										Handicap Accessible
									</label>
								</div>
								<Button
									className="w-full bg-[#1a3c5e] text-white hover:bg-[#2a5a8a]"
									disabled={
										addingSlot ||
										!slotForm.slotNumber ||
										!slotForm.pricePerHour ||
										selectedPropId === "none"
									}
									onClick={() =>
										addSlot({
											propertyId: selectedPropId,
											slotNumber: slotForm.slotNumber,
											slotType: slotForm.slotType,
											pricePerHour: Number(slotForm.pricePerHour),
											pricePerDay: slotForm.pricePerDay
												? Number(slotForm.pricePerDay)
												: undefined,
											isPremium: slotForm.isPremium,
											isHandicapAccessible: slotForm.isHandicapAccessible,
											vehicleType:
												slotForm.vehicleType !== "none"
													? slotForm.vehicleType
													: undefined,
										})
									}
								>
									{addingSlot ? (
										<Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
									) : (
										"Add Slot"
									)}
								</Button>
							</div>
						</DialogContent>
					</Dialog>
				</div>
			</div>

			{/* PROPERTIES SUMMARY */}
			{!isLoading && (properties?.length ?? 0) > 0 && (
				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
					{properties?.map((prop) => {
						const available =
							prop.slots?.filter((s) => s.status === "available").length ?? 0;
						const total = prop.slots?.length ?? 0;
						return (
							<Link href={`/Owner/slots/${prop.id}`} key={prop.id}>
								<Card className="cursor-pointer border-black/[0.07] bg-white transition hover:-translate-y-0.5 hover:shadow-md">
									<CardContent className="p-4">
										<div className="flex items-start justify-between">
											<div>
												<p className="font-semibold text-[#1a1a2e]">
													{prop.name}
												</p>
												<p className="text-muted-foreground text-xs">
													{prop.city}
												</p>
											</div>
											<Badge
												className={`border-0 ${available > 0 ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}
											>
												{available}/{total} free
											</Badge>
										</div>
									</CardContent>
								</Card>
							</Link>
						);
					})}
				</div>
			)}

			{/* SLOTS TABLE */}
			<Card className="border-black/[0.07] bg-white">
				<CardHeader className="pb-3">
					<div className="flex flex-wrap items-center justify-between gap-3">
						<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
							<ParkingSquareIcon className="h-4 w-4" /> All Slots
						</CardTitle>
						<Tabs onValueChange={setActiveTab} value={activeTab}>
							<TabsList className="border border-black/[0.07] bg-white">
								<TabsTrigger value="all">All</TabsTrigger>
								<TabsTrigger value="available">Available</TabsTrigger>
								<TabsTrigger value="booked">Booked</TabsTrigger>
								<TabsTrigger value="maintenance">Maintenance</TabsTrigger>
							</TabsList>
						</Tabs>
					</div>
				</CardHeader>
				<CardContent>
					{isLoading ? (
						<div className="space-y-3">
							{[1, 2, 3].map((i) => (
								<Skeleton className="h-14 rounded-lg" key={i} />
							))}
						</div>
					) : !filteredSlots?.length ? (
						<div className="py-12 text-center">
							<ParkingSquareIcon className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
							<p className="text-muted-foreground text-sm">No slots found</p>
						</div>
					) : (
						<div className="space-y-2">
							{filteredSlots.map((slot) => (
								<div
									className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-black/[0.05] bg-[#f0f4f8] px-4 py-3"
									key={slot.id}
								>
									<div>
										<div className="flex items-center gap-2">
											<p className="font-medium text-[#1a1a2e]">
												Slot {slot.slotNumber}
											</p>
											<Badge
												className={`border-0 text-[10px] capitalize ${SLOT_STATUS_COLORS[slot.status] ?? ""}`}
											>
												{slot.status}
											</Badge>
											{slot.isPremium && (
												<Badge className="border-0 bg-amber-50 text-[10px] text-amber-700">
													Premium
												</Badge>
											)}
										</div>
										<p className="text-muted-foreground text-xs capitalize">
											{slot.propertyName} · {slot.slotType} · ₹
											{slot.pricePerHour}/hr
										</p>
									</div>
									<div className="flex gap-2">
										<Button
											className="border-black/10 text-[#1a3c5e]"
											onClick={() => {
												setEditSlot({
													id: slot.id,
													slotNumber: slot.slotNumber,
													status: slot.status,
													pricePerHour: slot.pricePerHour,
												});
												setEditSlotOpen(true);
											}}
											size="sm"
											variant="outline"
										>
											<Pencil className="h-3 w-3" />
										</Button>
										<Button
											className="border-red-200 text-red-500 hover:bg-red-50"
											onClick={() => deleteSlot({ id: slot.id })}
											size="sm"
											variant="outline"
										>
											<Trash2Icon className="h-3 w-3" />
										</Button>
									</div>
								</div>
							))}
						</div>
					)}
				</CardContent>
			</Card>

			{/* EDIT SLOT DIALOG */}
			<Dialog onOpenChange={setEditSlotOpen} open={editSlotOpen}>
				<DialogContent className="sm:max-w-md">
					<DialogHeader>
						<DialogTitle>Update Slot {editSlot?.slotNumber}</DialogTitle>
					</DialogHeader>
					{editSlot && (
						<div className="space-y-4">
							<div className="space-y-1.5">
								<Label>Status</Label>
								<Select
									onValueChange={(v) =>
										setEditSlot((p) => (p ? { ...p, status: v } : p))
									}
									value={editSlot.status}
								>
									<SelectTrigger>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="available">Available</SelectItem>
										<SelectItem value="maintenance">Maintenance</SelectItem>
										<SelectItem value="occupied">Occupied</SelectItem>
									</SelectContent>
								</Select>
							</div>
							<div className="space-y-1.5">
								<Label>Price/Hour (₹)</Label>
								<Input
									onChange={(e) =>
										setEditSlot((p) =>
											p ? { ...p, pricePerHour: e.target.value } : p,
										)
									}
									type="number"
									value={editSlot.pricePerHour}
								/>
							</div>
							<Button
								className="w-full bg-[#1a3c5e] text-white hover:bg-[#2a5a8a]"
								disabled={updatingSlot}
								onClick={() =>
									updateSlot({
										id: editSlot.id,
										status: editSlot.status as
											| "available"
											| "booked"
											| "maintenance"
											| "occupied",
										pricePerHour: Number(editSlot.pricePerHour),
									})
								}
							>
								{updatingSlot ? (
									<Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
								) : (
									"Save Changes"
								)}
							</Button>
						</div>
					)}
				</DialogContent>
			</Dialog>
		</div>
	);
}
