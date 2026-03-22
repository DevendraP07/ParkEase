"use client";
import { Loader2Icon, ParkingSquareIcon, Pencil, UserIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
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
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

export default function OwnerProfilePage() {
	const utils = api.useUtils();
	const { data: profile, isLoading } = api.profile.getMe.useQuery();
	const { data: properties } = api.slot.getMyProperties.useQuery();

	const [editOpen, setEditOpen] = useState(false);
	const [form, setForm] = useState({
		name: "",
		phone: "",
		parkingPropertyName: "",
	});

	useEffect(() => {
		if (profile) {
			setForm({
				name: profile.name,
				phone: profile.phone ?? "",
				parkingPropertyName: profile.parkingPropertyName ?? "",
			});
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

	const totalSlots =
		properties?.reduce((sum, p) => sum + (p.slots?.length ?? 0), 0) ?? 0;
	const totalProperties = properties?.length ?? 0;

	return (
		<div className="w-full space-y-6">
			<div>
				<h1 className="font-bold text-3xl text-[#1a3c5e]">Profile</h1>
				<p className="mt-1 text-muted-foreground text-sm">
					Your account and parking business details
				</p>
			</div>

			{/* STATS */}
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
				{[
					{
						label: "Properties",
						value: totalProperties,
						color: "text-[#1a3c5e]",
						bg: "bg-[#1a3c5e]/10",
					},
					{
						label: "Total Slots",
						value: totalSlots,
						color: "text-green-600",
						bg: "bg-green-50",
					},
					{
						label: "Account Type",
						value: "Owner",
						color: "text-amber-600",
						bg: "bg-amber-50",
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

			{/* PERSONAL DETAILS */}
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
									<div className="space-y-1.5">
										<Label>Business / Property Name</Label>
										<Input
											onChange={(e) =>
												setForm((p) => ({
													...p,
													parkingPropertyName: e.target.value,
												}))
											}
											placeholder="e.g. Phoenix Parking Solutions"
											value={form.parkingPropertyName}
										/>
									</div>
									<Button
										className="w-full bg-[#1a3c5e] text-white hover:bg-[#2a5a8a]"
										disabled={updating}
										onClick={() =>
											updateProfile({
												name: form.name,
												phone: form.phone,
												parkingPropertyName: form.parkingPropertyName,
											})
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
									label: "Business Name",
									value: profile?.parkingPropertyName ?? "Not set",
								},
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

			{/* PROPERTIES */}
			<Card className="border-black/[0.07] bg-white">
				<CardHeader className="pb-2">
					<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
						<ParkingSquareIcon className="h-4 w-4" /> My Properties
					</CardTitle>
				</CardHeader>
				<CardContent>
					{!properties?.length ? (
						<div className="py-8 text-center">
							<ParkingSquareIcon className="mx-auto mb-2 h-8 w-8 text-muted-foreground/30" />
							<p className="text-muted-foreground text-sm">
								No properties added yet
							</p>
						</div>
					) : (
						<div className="space-y-2">
							{properties.map((prop) => {
								const available =
									prop.slots?.filter((s) => s.status === "available").length ??
									0;
								return (
									<div
										className="flex items-center justify-between rounded-lg border border-black/[0.05] bg-[#f0f4f8] px-4 py-3"
										key={prop.id}
									>
										<div>
											<p className="font-medium text-[#1a1a2e]">{prop.name}</p>
											<p className="text-muted-foreground text-xs">
												{prop.city}
												{prop.area ? `, ${prop.area}` : ""} ·{" "}
												{prop.slots?.length ?? 0} slots
											</p>
										</div>
										<span
											className={`rounded-full px-2.5 py-1 font-medium text-xs ${
												available > 0
													? "bg-green-50 text-green-700"
													: "bg-red-50 text-red-600"
											}`}
										>
											{available} free
										</span>
									</div>
								);
							})}
						</div>
					)}
				</CardContent>
			</Card>
		</div>
	);
}
