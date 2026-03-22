"use client";
import {
	Loader2Icon,
	MessageSquareIcon,
	PlusIcon,
	StarIcon,
} from "lucide-react";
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
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/trpc/react";

const TYPE_COLORS: Record<string, string> = {
	rating: "bg-amber-50 text-amber-700",
	complaint: "bg-red-50 text-red-600",
	issue: "bg-orange-50 text-orange-700",
	suggestion: "bg-blue-50 text-blue-700",
};

export default function CustomerFeedbackPage() {
	const utils = api.useUtils();
	const [open, setOpen] = useState(false);
	const [type, setType] = useState<
		"rating" | "complaint" | "issue" | "suggestion"
	>("rating");
	const [rating, setRating] = useState(0);
	const [message, setMessage] = useState("");
	const [selectedBookingId, setSelectedBookingId] = useState("none");

	const { data: feedbacks, isLoading } = api.feedback.getMyFeedback.useQuery();
	const { data: bookings } = api.booking.getMyBookings.useQuery();

	const completedBookings =
		bookings?.filter((b) => b.status === "completed") ?? [];

	const { mutate: submit, isPending: submitting } =
		api.feedback.submit.useMutation({
			onSuccess: () => {
				toast.success("Feedback submitted!");
				setOpen(false);
				setType("rating");
				setRating(0);
				setMessage("");
				setSelectedBookingId("none");
				void utils.feedback.getMyFeedback.invalidate();
			},
			onError: (e) => toast.error(e.message),
		});

	function handleSubmit() {
		if (type === "rating" && rating === 0) {
			toast.error("Please select a rating");
			return;
		}
		const booking = completedBookings.find((b) => b.id === selectedBookingId);
		submit({
			type,
			rating: type === "rating" ? rating : undefined,
			message: message || undefined,
			bookingId: selectedBookingId !== "none" ? selectedBookingId : undefined,
			propertyId: booking?.property ? undefined : undefined,
			ownerId: booking?.ownerId,
		});
	}

	return (
		<div className="w-full space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="font-bold text-3xl text-[#1a3c5e]">
						Feedback & Ratings
					</h1>
					<p className="mt-1 text-muted-foreground text-sm">
						Rate your parking experience and report issues
					</p>
				</div>
				<Dialog onOpenChange={setOpen} open={open}>
					<DialogTrigger asChild>
						<Button className="bg-[#1a3c5e] text-white hover:bg-[#2a5a8a]">
							<PlusIcon className="mr-2 h-4 w-4" /> Submit Feedback
						</Button>
					</DialogTrigger>
					<DialogContent className="sm:max-w-md">
						<DialogHeader>
							<DialogTitle>Submit Feedback</DialogTitle>
						</DialogHeader>
						<div className="space-y-4">
							<div className="space-y-1.5">
								<Label>Type</Label>
								<Select
									onValueChange={(v) =>
										setType(
											v as "rating" | "complaint" | "issue" | "suggestion",
										)
									}
									value={type}
								>
									<SelectTrigger>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="rating">Rating</SelectItem>
										<SelectItem value="complaint">Complaint</SelectItem>
										<SelectItem value="issue">Report Issue</SelectItem>
										<SelectItem value="suggestion">Suggestion</SelectItem>
									</SelectContent>
								</Select>
							</div>

							{completedBookings.length > 0 && (
								<div className="space-y-1.5">
									<Label>Booking (optional)</Label>
									<Select
										onValueChange={setSelectedBookingId}
										value={selectedBookingId}
									>
										<SelectTrigger>
											<SelectValue placeholder="Select a booking" />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="none">
												Not linked to a booking
											</SelectItem>
											{completedBookings.map((b) => (
												<SelectItem key={b.id} value={b.id}>
													{b.bookingRef} — {b.property.name}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</div>
							)}

							{type === "rating" && (
								<div className="space-y-1.5">
									<Label>Rating</Label>
									<div className="flex gap-1">
										{[1, 2, 3, 4, 5].map((star) => (
											<button
												className="transition hover:scale-110"
												key={star}
												onClick={() => setRating(star)}
												type="button"
											>
												<StarIcon
													className={`h-8 w-8 ${
														star <= rating
															? "fill-amber-400 text-amber-400"
															: "text-gray-300"
													}`}
												/>
											</button>
										))}
									</div>
								</div>
							)}

							<div className="space-y-1.5">
								<Label>
									Message{" "}
									<span className="text-muted-foreground text-xs">
										(max 500 chars)
									</span>
								</Label>
								<Textarea
									maxLength={500}
									onChange={(e) => setMessage(e.target.value)}
									placeholder="Describe your experience..."
									rows={4}
									value={message}
								/>
								<p className="text-right text-muted-foreground text-xs">
									{message.length}/500
								</p>
							</div>

							<Button
								className="w-full bg-[#1a3c5e] text-white hover:bg-[#2a5a8a]"
								disabled={submitting}
								onClick={handleSubmit}
							>
								{submitting ? (
									<Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
								) : (
									<MessageSquareIcon className="mr-2 h-4 w-4" />
								)}
								Submit
							</Button>
						</div>
					</DialogContent>
				</Dialog>
			</div>

			<Card className="border-black/[0.07] bg-white">
				<CardHeader className="pb-3">
					<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
						<MessageSquareIcon className="h-4 w-4" /> My Feedback
					</CardTitle>
				</CardHeader>
				<CardContent>
					{isLoading ? (
						<div className="space-y-3">
							{[1, 2, 3].map((i) => (
								<Skeleton className="h-20 rounded-lg" key={i} />
							))}
						</div>
					) : !feedbacks?.length ? (
						<div className="py-12 text-center">
							<MessageSquareIcon className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
							<p className="text-muted-foreground text-sm">
								No feedback submitted yet
							</p>
						</div>
					) : (
						<div className="space-y-3">
							{feedbacks.map((fb) => (
								<div
									className="rounded-lg border border-black/[0.05] bg-[#f0f4f8] p-4"
									key={fb.id}
								>
									<div className="flex flex-wrap items-center gap-2">
										<Badge
											className={`border-0 capitalize ${TYPE_COLORS[fb.type] ?? ""}`}
										>
											{fb.type}
										</Badge>
										{fb.rating !== null && (
											<div className="flex items-center gap-0.5">
												{[1, 2, 3, 4, 5].map((star) => (
													<StarIcon
														className={`h-3.5 w-3.5 ${
															star <= (fb.rating ?? 0)
																? "fill-amber-400 text-amber-400"
																: "text-gray-300"
														}`}
														key={star}
													/>
												))}
											</div>
										)}
										{fb.isResolved && (
											<Badge className="border-0 bg-green-50 text-green-700">
												Resolved
											</Badge>
										)}
									</div>
									{fb.message && (
										<p className="mt-2 text-[#1a1a2e] text-sm">{fb.message}</p>
									)}
									<p className="mt-2 text-muted-foreground text-xs">
										{fb.property?.name ?? "General"} ·{" "}
										{new Date(fb.createdAt).toLocaleDateString("en-IN")}
									</p>
								</div>
							))}
						</div>
					)}
				</CardContent>
			</Card>
		</div>
	);
}
