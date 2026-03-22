"use client";
import { EyeIcon, EyeOffIcon, Loader2Icon } from "lucide-react";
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
import { authClient } from "@/server/better-auth/client";

export default function LoginPage() {
	const router = useRouter();
	const [loading, setLoading] = useState(false);
	const [showPassword, setShowPassword] = useState(false);
	const [form, setForm] = useState({ email: "", password: "" });

	async function handleSubmit(e: React.FormEvent) {
		e.preventDefault();
		setLoading(true);
		try {
			const { data, error } = await authClient.signIn.email({
				email: form.email,
				password: form.password,
			});
			if (error) {
				toast.error(error.message ?? "Invalid credentials");
				return;
			}
			// @ts-expect-error — additionalFields
			const role = data?.user?.role as string;
			if (role === "customer") router.push("/Customer/dashboard");
			else if (role === "owner") router.push("/Owner/dashboard");
			else router.push("/");
		} catch {
			toast.error("Something went wrong");
		} finally {
			setLoading(false);
		}
	}

	return (
		<div className="flex min-h-screen items-center justify-center bg-[#f0f4f8] px-4">
			<div className="w-full max-w-md">
				<div className="mb-8 text-center">
					<div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#1a3c5e] font-bold text-white text-xl">
						P
					</div>
					<h1 className="font-bold text-3xl text-[#1a3c5e]">ParkEase</h1>
					<p className="mt-1 text-[#7a7a8c] text-sm">Sign in to your account</p>
				</div>
				<Card className="border-black/[0.07] bg-white shadow-sm">
					<CardHeader className="pb-2">
						<CardTitle className="text-[#1a1a2e] text-xl">
							Welcome back
						</CardTitle>
						<CardDescription>
							Enter your credentials to continue
						</CardDescription>
					</CardHeader>
					<CardContent>
						<form className="space-y-4" onSubmit={handleSubmit}>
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
								<Label>Password</Label>
								<div className="relative">
									<Input
										className="pr-10"
										onChange={(e) =>
											setForm((p) => ({ ...p, password: e.target.value }))
										}
										placeholder="••••••••"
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
										Signing in...
									</>
								) : (
									"Sign In"
								)}
							</Button>
						</form>
						<p className="mt-4 text-center text-muted-foreground text-sm">
							Don&apos;t have an account?{" "}
							<Link
								className="font-medium text-[#1a3c5e] hover:underline"
								href="/register"
							>
								Register
							</Link>
						</p>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}
