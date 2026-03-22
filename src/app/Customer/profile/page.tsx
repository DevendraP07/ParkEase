"use client";
import {
	CarIcon,
	Loader2Icon,
	Pencil,
	PlusIcon,
	Trash2Icon,
	UserIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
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
import { api } from "@/trpc/react";

export default function CustomerProfilePage() {
	const utils = api.useUtils();
	const { data: profile, isLoading } = api.profile.getMe.useQuery();
	const { data: vehicles, isLoading: vLoading } =
		api.profile.getVehicles.useQuery();

	const [editOpen, setEditOpen] = useState(false);
	const [form, setForm] = useState({ name: "", phone: "" });

	useEffect(() => {
		if (profile) {
			setForm({ name: profile.name, phone: profile.phone ?? "" });
		}
	}, [profile]);

	const { mutate: updateProfile, isPending: updating } =
		api.profile.update.useMutation({
			onSuccess: () => {
				toast.success("Profile updated");
				setEditOpen(false);
				void utils.profile.getMe.invalidate();
			},
			onError: (e) => toast.error(e.message),
		});

	// Vehicle add dialog
	const [vOpen, setVOpen] = useState(false);
	const [vForm, setVForm] = useState({
		vehicleType: "four_wheeler" as
			| "two_wheeler"
			| "four_wheeler"
			| "heavy_vehicle",
		registrationNumber: "",
		label: "",
		isPrimary: false,
	});

	const { mutate: addVehicle, isPending: addingVehicle } =
		api.profile.addVehicle.useMutation({
			onSuccess: () => {
				toast.success("Vehicle added");
				setVOpen(false);
				setVForm({
					vehicleType: "four_wheeler",
					registrationNumber: "",
					label: "",
					isPrimary: false,
				});
				void utils.profile.getVehicles.invalidate();
			},
			onError: (e) => toast.error(e.message),
		});

	const { mutate: deleteVehicle } = api.profile.deleteVehicle.useMutation({
		onSuccess: () => {
			toast.success("Vehicle removed");
			void utils.profile.getVehicles.invalidate();
		},
		onError: (e) => toast.error(e.message),
	});

	return (
		<div className="w-full space-y-6">
			<div>
				<h1 className="font-bold text-3xl text-[#1a3c5e]">Profile</h1>
				<p className="mt-1 text-muted-foreground text-sm">
					Manage your personal and vehicle details
				</p>
			</div>

			{/* PROFILE */}
			<Card className="border-black/[0.07] bg-white">
				<CardHeader className="pb-2">
					<div className="flex items-center justify-between">
						<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
							<UserIcon className="h-4 w-4" /> Personal Details
						</CardTitle>
						<Dialog onOpenChange={setEditOpen} open={editOpen}>
							<DialogTrigger asChild>
								<Button
									className="border-black/10 text-[#1a3c5e]"
									size="sm"
									variant="outline"
								>
									<Pencil className="mr-2 h-3 w-3" /> Edit
								</Button>
							</DialogTrigger>
							<DialogContent className="sm:max-w-md">
								<DialogHeader>
									<DialogTitle>Edit Profile</DialogTitle>
								</DialogHeader>
								<div className="space-y-4">
									<div className="space-y-1.5">
										<Label>Full Name</Label>
										<Input
											onChange={(e) =>
												setForm((p) => ({ ...p, name: e.target.value }))
											}
											value={form.name}
										/>
									</div>
									<div className="space-y-1.5">
										<Label>Phone</Label>
										<Input
											onChange={(e) =>
												setForm((p) => ({ ...p, phone: e.target.value }))
											}
											placeholder="+91 XXXXX XXXXX"
											value={form.phone}
										/>
									</div>
									<Button
										className="w-full bg-[#1a3c5e] text-white hover:bg-[#2a5a8a]"
										disabled={updating}
										onClick={() =>
											updateProfile({ name: form.name, phone: form.phone })
										}
									>
										{updating ? (
											<Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
										) : (
											"Save Changes"
										)}
									</Button>
								</div>
							</DialogContent>
						</Dialog>
					</div>
				</CardHeader>
				<CardContent>
					{isLoading ? (
						<div className="space-y-3">
							{[1, 2, 3].map((i) => (
								<Skeleton className="h-8 rounded" key={i} />
							))}
						</div>
					) : (
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							{[
								{ label: "Full Name", value: profile?.name },
								{ label: "Email", value: profile?.email },
								{ label: "Phone", value: profile?.phone ?? "Not set" },
								{
									label: "Member Since",
									value: profile?.createdAt
										? new Date(profile.createdAt).toLocaleDateString("en-IN", {
												dateStyle: "medium",
											})
										: "—",
								},
							].map((field) => (
								<div key={field.label}>
									<p className="text-muted-foreground text-xs">{field.label}</p>
									<p className="mt-0.5 font-medium text-[#1a1a2e]">
										{field.value}
									</p>
								</div>
							))}
						</div>
					)}
				</CardContent>
			</Card>

			{/* VEHICLES */}
			<Card className="border-black/[0.07] bg-white">
				<CardHeader className="pb-2">
					<div className="flex items-center justify-between">
						<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
							<CarIcon className="h-4 w-4" /> My Vehicles
						</CardTitle>
						<Dialog onOpenChange={setVOpen} open={vOpen}>
							<DialogTrigger asChild>
								<Button
									className="bg-[#1a3c5e] text-white hover:bg-[#2a5a8a]"
									size="sm"
								>
									<PlusIcon className="mr-2 h-4 w-4" /> Add Vehicle
								</Button>
							</DialogTrigger>
							<DialogContent className="sm:max-w-md">
								<DialogHeader>
									<DialogTitle>Add Vehicle</DialogTitle>
								</DialogHeader>
								<div className="space-y-4">
									<div className="space-y-1.5">
										<Label>Vehicle Type</Label>
										<Select
											onValueChange={(v) =>
												setVForm((p) => ({
													...p,
													vehicleType: v as typeof vForm.vehicleType,
												}))
											}
											value={vForm.vehicleType}
										>
											<SelectTrigger>
												<SelectValue />
											</SelectTrigger>
											<SelectContent>
												<SelectItem value="two_wheeler">Two Wheeler</SelectItem>
												<SelectItem value="four_wheeler">
													Four Wheeler
												</SelectItem>
												<SelectItem value="heavy_vehicle">
													Heavy Vehicle
												</SelectItem>
											</SelectContent>
										</Select>
									</div>
									<div className="space-y-1.5">
										<Label>Registration Number</Label>
										<Input
											onChange={(e) =>
												setVForm((p) => ({
													...p,
													registrationNumber: e.target.value,
												}))
											}
											placeholder="KA 01 AB 1234"
											value={vForm.registrationNumber}
										/>
									</div>
									<div className="space-y-1.5">
										<Label>Label (optional)</Label>
										<Input
											onChange={(e) =>
												setVForm((p) => ({ ...p, label: e.target.value }))
											}
											placeholder="e.g. My Car"
											value={vForm.label}
										/>
									</div>
									<Button
										className="w-full bg-[#1a3c5e] text-white hover:bg-[#2a5a8a]"
										disabled={addingVehicle || !vForm.registrationNumber}
										onClick={() => addVehicle(vForm)}
									>
										{addingVehicle ? (
											<Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
										) : (
											"Add Vehicle"
										)}
									</Button>
								</div>
							</DialogContent>
						</Dialog>
					</div>
				</CardHeader>
				<CardContent>
					{vLoading ? (
						<div className="space-y-2">
							{[1, 2].map((i) => (
								<Skeleton className="h-14 rounded-lg" key={i} />
							))}
						</div>
					) : !vehicles?.length ? (
						<div className="py-8 text-center">
							<CarIcon className="mx-auto mb-2 h-8 w-8 text-muted-foreground/30" />
							<p className="text-muted-foreground text-sm">No vehicles added</p>
						</div>
					) : (
						<div className="space-y-2">
							{vehicles.map((v) => (
								<div
									className="flex items-center justify-between rounded-lg border border-black/[0.05] bg-[#f0f4f8] px-4 py-3"
									key={v.id}
								>
									<div>
										<div className="flex items-center gap-2">
											<p className="font-medium text-[#1a1a2e]">
												{v.registrationNumber}
											</p>
											{v.isPrimary && (
												<Badge className="border-0 bg-[#1a3c5e] text-[10px] text-white">
													Primary
												</Badge>
											)}
										</div>
										<p className="text-muted-foreground text-xs capitalize">
											{v.vehicleType.replace("_", " ")}
											{v.label ? ` · ${v.label}` : ""}
										</p>
									</div>
									<button
										className="text-muted-foreground transition hover:text-red-500"
										onClick={() => deleteVehicle({ id: v.id })}
										type="button"
									>
										<Trash2Icon className="h-4 w-4" />
									</button>
								</div>
							))}
						</div>
					)}
				</CardContent>
			</Card>
		</div>
	);
}
