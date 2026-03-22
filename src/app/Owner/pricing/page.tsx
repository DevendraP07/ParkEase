"use client";
import { Loader2Icon, PlusIcon, TagIcon, Trash2Icon } from "lucide-react";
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
import { api } from "@/trpc/react";

export default function OwnerPricingPage() {
	const utils = api.useUtils();
	const [open, setOpen] = useState(false);
	const [selectedPropId, setSelectedPropId] = useState("none");
	const [form, setForm] = useState({
		label: "",
		discountPercent: "",
		discountFlat: "",
		peakPriceMultiplier: "",
		validFrom: "",
		validTo: "",
	});

	const { data: properties } = api.slot.getMyProperties.useQuery();
	const { data: rules, isLoading } = api.pricing.getMyRules.useQuery();

	const { mutate: createRule, isPending: creating } =
		api.pricing.create.useMutation({
			onSuccess: () => {
				toast.success("Pricing rule created");
				setOpen(false);
				setForm({
					label: "",
					discountPercent: "",
					discountFlat: "",
					peakPriceMultiplier: "",
					validFrom: "",
					validTo: "",
				});
				setSelectedPropId("none");
				void utils.pricing.getMyRules.invalidate();
			},
			onError: (e) => toast.error(e.message),
		});

	const { mutate: deleteRule } = api.pricing.delete.useMutation({
		onSuccess: () => {
			toast.success("Rule deleted");
			void utils.pricing.getMyRules.invalidate();
		},
		onError: (e) => toast.error(e.message),
	});

	const { mutate: toggleRule } = api.pricing.update.useMutation({
		onSuccess: () => void utils.pricing.getMyRules.invalidate(),
		onError: (e) => toast.error(e.message),
	});

	return (
		<div className="w-full space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="font-bold text-3xl text-[#1a3c5e]">
						Pricing & Offers
					</h1>
					<p className="mt-1 text-muted-foreground text-sm">
						Set dynamic pricing and promotional offers
					</p>
				</div>
				<Dialog onOpenChange={setOpen} open={open}>
					<DialogTrigger asChild>
						<Button className="bg-[#1a3c5e] text-white hover:bg-[#2a5a8a]">
							<PlusIcon className="mr-2 h-4 w-4" /> Add Rule
						</Button>
					</DialogTrigger>
					<DialogContent className="sm:max-w-lg">
						<DialogHeader>
							<DialogTitle>Create Pricing Rule</DialogTitle>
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
							<div className="space-y-1.5">
								<Label>Rule Label</Label>
								<Input
									onChange={(e) =>
										setForm((p) => ({ ...p, label: e.target.value }))
									}
									placeholder="e.g. Weekend Discount, Peak Hours"
									value={form.label}
								/>
							</div>
							<div className="grid grid-cols-3 gap-3">
								<div className="space-y-1.5">
									<Label>Discount %</Label>
									<Input
										onChange={(e) =>
											setForm((p) => ({
												...p,
												discountPercent: e.target.value,
											}))
										}
										placeholder="10"
										type="number"
										value={form.discountPercent}
									/>
								</div>
								<div className="space-y-1.5">
									<Label>Flat Off (₹)</Label>
									<Input
										onChange={(e) =>
											setForm((p) => ({ ...p, discountFlat: e.target.value }))
										}
										placeholder="50"
										type="number"
										value={form.discountFlat}
									/>
								</div>
								<div className="space-y-1.5">
									<Label>Peak Multiplier</Label>
									<Input
										onChange={(e) =>
											setForm((p) => ({
												...p,
												peakPriceMultiplier: e.target.value,
											}))
										}
										placeholder="1.5"
										type="number"
										value={form.peakPriceMultiplier}
									/>
								</div>
							</div>
							<div className="grid grid-cols-2 gap-3">
								<div className="space-y-1.5">
									<Label>Valid From</Label>
									<Input
										onChange={(e) =>
											setForm((p) => ({ ...p, validFrom: e.target.value }))
										}
										type="datetime-local"
										value={form.validFrom}
									/>
								</div>
								<div className="space-y-1.5">
									<Label>Valid To</Label>
									<Input
										onChange={(e) =>
											setForm((p) => ({ ...p, validTo: e.target.value }))
										}
										type="datetime-local"
										value={form.validTo}
									/>
								</div>
							</div>
							<Button
								className="w-full bg-[#1a3c5e] text-white hover:bg-[#2a5a8a]"
								disabled={creating || !form.label || selectedPropId === "none"}
								onClick={() =>
									createRule({
										propertyId: selectedPropId,
										label: form.label,
										discountPercent: form.discountPercent
											? Number(form.discountPercent)
											: undefined,
										discountFlat: form.discountFlat
											? Number(form.discountFlat)
											: undefined,
										peakPriceMultiplier: form.peakPriceMultiplier
											? Number(form.peakPriceMultiplier)
											: undefined,
										validFrom: form.validFrom
											? new Date(form.validFrom)
											: undefined,
										validTo: form.validTo ? new Date(form.validTo) : undefined,
									})
								}
							>
								{creating ? (
									<Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
								) : (
									"Create Rule"
								)}
							</Button>
						</div>
					</DialogContent>
				</Dialog>
			</div>

			<Card className="border-black/[0.07] bg-white">
				<CardHeader className="pb-3">
					<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
						<TagIcon className="h-4 w-4" /> Pricing Rules
					</CardTitle>
				</CardHeader>
				<CardContent>
					{isLoading ? (
						<div className="space-y-3">
							{[1, 2, 3].map((i) => (
								<Skeleton className="h-16 rounded-lg" key={i} />
							))}
						</div>
					) : !rules?.length ? (
						<div className="py-12 text-center">
							<TagIcon className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
							<p className="text-muted-foreground text-sm">
								No pricing rules yet
							</p>
							<p className="mt-1 text-muted-foreground text-xs">
								Create discounts or peak-hour multipliers for your properties
							</p>
						</div>
					) : (
						<div className="space-y-3">
							{rules.map((rule) => (
								<div
									className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-black/[0.05] bg-[#f0f4f8] px-4 py-3"
									key={rule.id}
								>
									<div>
										<div className="flex items-center gap-2">
											<p className="font-medium text-[#1a1a2e]">{rule.label}</p>
											<Badge
												className={`border-0 ${rule.isActive ? "bg-green-50 text-green-700" : "bg-gray-50 text-gray-500"}`}
											>
												{rule.isActive ? "Active" : "Inactive"}
											</Badge>
										</div>
										<p className="text-muted-foreground text-xs">
											{rule.property.name}
											{rule.discountPercent
												? ` · ${rule.discountPercent}% off`
												: ""}
											{rule.discountFlat
												? ` · ₹${rule.discountFlat} flat off`
												: ""}
											{rule.peakPriceMultiplier
												? ` · ${rule.peakPriceMultiplier}x peak`
												: ""}
										</p>
										{rule.validFrom && rule.validTo && (
											<p className="text-muted-foreground text-xs">
												{new Date(rule.validFrom).toLocaleDateString("en-IN")} →{" "}
												{new Date(rule.validTo).toLocaleDateString("en-IN")}
											</p>
										)}
									</div>
									<div className="flex gap-2">
										<Button
											className="border-black/10 text-[#1a3c5e]"
											onClick={() =>
												toggleRule({ id: rule.id, isActive: !rule.isActive })
											}
											size="sm"
											variant="outline"
										>
											{rule.isActive ? "Deactivate" : "Activate"}
										</Button>
										<Button
											className="border-red-200 text-red-500 hover:bg-red-50"
											onClick={() => deleteRule({ id: rule.id })}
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
		</div>
	);
}
