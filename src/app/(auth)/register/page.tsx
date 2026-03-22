"use client";
import {
	CarIcon,
	EyeIcon,
	EyeOffIcon,
	Loader2Icon,
	ParkingSquareIcon,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { authClient } from "@/server/better-auth/client";

type Role = "customer" | "owner";

export default function RegisterPage() {
	const router = useRouter();
	const [loading, setLoading] = useState(false);
	const [showPassword, setShowPassword] = useState(false);
	const [role, setRole] = useState<Role>("customer");
	const [form, setForm] = useState({
		name: "",
		email: "",
		phone: "",
		password: "",
		vehicleType: "",
		registrationNumber: "",
		parkingPropertyName: "",
	});

	async function handleSubmit(e: React.FormEvent) {
		e.preventDefault();
		if (form.password.length < 8) {
			toast.error("Password must be at least 8 characters");
			return;
		}
		if (role === "customer" && !form.vehicleType) {
			toast.error("Please select a vehicle type");
			return;
		}
		setLoading(true);
		try {
			const { error } = await authClient.signUp.email({
				name: form.name,
				email: form.email,
				password: form.password,
				// @ts-expect-error — additionalFields
				role,
				phone: form.phone,
				vehicleType: role === "customer" ? form.vehicleType : undefined,
				registrationNumber:
					role === "customer" ? form.registrationNumber : undefined,
				parkingPropertyName:
					role === "owner" ? form.parkingPropertyName : undefined,
			});
			if (error) {
				toast.error(error.message ?? "Registration failed");
				return;
			}
			toast.success("Account created! Please sign in.");
			router.push("/login");
		} catch {
			toast.error("Something went wrong");
		} finally {
			setLoading(false);
		}
	}

	return (
		<div className="flex min-h-screen items-center justify-center bg-[#f0f4f8] px-4 py-10">
			<div className="w-full max-w-md">
				<div className="mb-8 text-center">
					<div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#1a3c5e] font-bold text-white text-xl">
						P
					</div>
					<h1 className="font-bold text-3xl text-[#1a3c5e]">ParkEase</h1>
					<p className="mt-1 text-[#7a7a8c] text-sm">Create your account</p>
				</div>
				<Card className="border-black/[0.07] bg-white shadow-sm">
					<CardHeader className="pb-2">
						<CardTitle className="text-[#1a1a2e] text-xl">
							Get started
						</CardTitle>
						<CardDescription>
							Choose your role and fill in your details
						</CardDescription>
					</CardHeader>
					<CardContent>
						{/* ROLE SELECTOR */}
						<div className="mb-5 grid grid-cols-2 gap-3">
							<button
								className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition ${
									role === "customer"
										? "border-[#1a3c5e] bg-[#1a3c5e]/5"
										: "border-black/[0.08] hover:border-[#1a3c5e]/30"
								}`}
								onClick={() => setRole("customer")}
								type="button"
							>
								<CarIcon
									className={`h-6 w-6 ${role === "customer" ? "text-[#1a3c5e]" : "text-muted-foreground"}`}
								/>
								<span
									className={`font-medium text-sm ${role === "customer" ? "text-[#1a3c5e]" : "text-muted-foreground"}`}
								>
									Customer
								</span>
								<span className="text-[10px] text-muted-foreground">
									Book parking slots
								</span>
							</button>
							<button
								className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition ${
									role === "owner"
										? "border-[#f59e0b] bg-[#f59e0b]/5"
										: "border-black/[0.08] hover:border-[#f59e0b]/30"
								}`}
								onClick={() => setRole("owner")}
								type="button"
							>
								<ParkingSquareIcon
									className={`h-6 w-6 ${role === "owner" ? "text-[#f59e0b]" : "text-muted-foreground"}`}
								/>
								<span
									className={`font-medium text-sm ${role === "owner" ? "text-[#d97706]" : "text-muted-foreground"}`}
								>
									Parking Owner
								</span>
								<span className="text-[10px] text-muted-foreground">
									Manage your lots
								</span>
							</button>
						</div>

						<form className="space-y-4" onSubmit={handleSubmit}>
							<div className="space-y-1.5">
								<Label>Full Name</Label>
								<Input
									onChange={(e) =>
										setForm((p) => ({ ...p, name: e.target.value }))
									}
									placeholder="John Doe"
									required
									value={form.name}
								/>
							</div>
							<div className="space-y-1.5">
								<Label>Email</Label>
								<Input
									onChange={(e) =>
										setForm((p) => ({ ...p, email: e.target.value }))
									}
									placeholder="you@example.com"
									required
									type="email"
									value={form.email}
								/>
							</div>
							<div className="space-y-1.5">
								<Label>Phone Number</Label>
								<Input
									onChange={(e) =>
										setForm((p) => ({ ...p, phone: e.target.value }))
									}
									placeholder="+91 XXXXX XXXXX"
									value={form.phone}
								/>
							</div>

							{/* Customer-specific fields */}
							{role === "customer" && (
								<div className="grid grid-cols-2 gap-3">
									<div className="space-y-1.5">
										<Label>Vehicle Type</Label>
										<Select
											value={form.vehicleType}
											onValueChange={(v) =>
												setForm((p) => ({ ...p, vehicleType: v }))
											}
										>
											<SelectTrigger>
												<SelectValue placeholder="Select type" />
											</SelectTrigger>
											<SelectContent>
												<SelectItem value="two_wheeler">
													Two Wheeler
												</SelectItem>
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
										<Label>Reg. Number</Label>
										<Input
											onChange={(e) =>
												setForm((p) => ({
													...p,
													registrationNumber: e.target.value,
												}))
											}
											placeholder="KA 01 AB 1234"
											value={form.registrationNumber}
										/>
									</div>
								</div>
							)}

							{/* Owner-specific fields */}
							{role === "owner" && (
								<div className="space-y-1.5">
									<Label>Parking Property Name</Label>
									<Input
										onChange={(e) =>
											setForm((p) => ({
												...p,
												parkingPropertyName: e.target.value,
											}))
										}
										placeholder="e.g. Phoenix Mall Parking"
										value={form.parkingPropertyName}
									/>
								</div>
							)}

							<div className="space-y-1.5">
								<Label>Password</Label>
								<div className="relative">
									<Input
										className="pr-10"
										onChange={(e) =>
											setForm((p) => ({ ...p, password: e.target.value }))
										}
										placeholder="Min 8 characters"
										required
										type={showPassword ? "text" : "password"}
										value={form.password}
									/>
									<button
										className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
										onClick={() => setShowPassword((p) => !p)}
										type="button"
									>
										{showPassword ? (
											<EyeOffIcon className="h-4 w-4" />
										) : (
											<EyeIcon className="h-4 w-4" />
										)}
									</button>
								</div>
							</div>

							<Button
								className="w-full bg-[#1a3c5e] text-white hover:bg-[#2a5a8a]"
								disabled={loading}
								type="submit"
							>
								{loading ? (
									<>
										<Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
										Creating account...
									</>
								) : (
									"Create Account"
								)}
							</Button>
						</form>

						<p className="mt-4 text-center text-muted-foreground text-sm">
							Already have an account?{" "}
							<Link
								className="font-medium text-[#1a3c5e] hover:underline"
								href="/login"
							>
								Sign in
							</Link>
						</p>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}