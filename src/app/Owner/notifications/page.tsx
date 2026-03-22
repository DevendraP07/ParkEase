"use client";
import { BellIcon, CheckCheckIcon } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

const TYPE_COLORS: Record<string, string> = {
	booking: "bg-blue-50 text-blue-700",
	payment: "bg-green-50 text-green-700",
	reminder: "bg-amber-50 text-amber-700",
	maintenance: "bg-red-50 text-red-600",
	system: "bg-gray-50 text-gray-600",
};

export default function OwnerNotificationsPage() {
	const utils = api.useUtils();
	const { data: notifications, isLoading } = api.notification.getAll.useQuery();

	const { mutate: markRead } = api.notification.markRead.useMutation({
		onSuccess: () => {
			void utils.notification.getAll.invalidate();
			void utils.notification.getUnreadCount.invalidate();
		},
	});

	const { mutate: markAllRead, isPending: markingAll } =
		api.notification.markAllRead.useMutation({
			onSuccess: () => {
				toast.success("All marked as read");
				void utils.notification.getAll.invalidate();
				void utils.notification.getUnreadCount.invalidate();
			},
		});

	const unreadCount = notifications?.filter((n) => !n.isRead).length ?? 0;

	return (
		<div className="w-full space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="font-bold text-3xl text-[#1a3c5e]">Notifications</h1>
					<p className="mt-1 text-muted-foreground text-sm">
						{unreadCount} unread notification{unreadCount !== 1 ? "s" : ""}
					</p>
				</div>
				{unreadCount > 0 && (
					<Button
						className="border-black/10 text-[#1a3c5e]"
						disabled={markingAll}
						onClick={() => markAllRead()}
						size="sm"
						variant="outline"
					>
						<CheckCheckIcon className="mr-2 h-4 w-4" />
						Mark all read
					</Button>
				)}
			</div>

			<Card className="border-black/[0.07] bg-white">
				<CardHeader className="pb-3">
					<CardTitle className="flex items-center gap-2 font-semibold text-[#1a1a2e] text-base">
						<BellIcon className="h-4 w-4" /> All Notifications
					</CardTitle>
				</CardHeader>
				<CardContent>
					{isLoading ? (
						<div className="space-y-3">
							{[1, 2, 3].map((i) => (
								<Skeleton className="h-16 rounded-lg" key={i} />
							))}
						</div>
					) : !notifications?.length ? (
						<div className="py-12 text-center">
							<BellIcon className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
							<p className="text-muted-foreground text-sm">
								No notifications yet
							</p>
						</div>
					) : (
						<div className="space-y-2">
							{notifications.map((n) => (
								<div
									className={`flex items-start justify-between gap-3 rounded-lg border px-4 py-3 transition ${
										n.isRead
											? "border-black/[0.05] bg-[#f0f4f8]"
											: "border-[#1a3c5e]/20 bg-[#1a3c5e]/5"
									}`}
									key={n.id}
								>
									<div className="flex-1">
										<div className="flex flex-wrap items-center gap-2">
											<p className="font-semibold text-[#1a1a2e] text-sm">
												{n.title}
											</p>
											<Badge
												className={`border-0 text-[10px] capitalize ${TYPE_COLORS[n.type] ?? ""}`}
											>
												{n.type}
											</Badge>
											{!n.isRead && (
												<span className="h-1.5 w-1.5 rounded-full bg-[#1a3c5e]" />
											)}
										</div>
										<p className="mt-0.5 text-muted-foreground text-sm">
											{n.message}
										</p>
										<p className="mt-1 text-muted-foreground text-xs">
											{new Date(n.createdAt).toLocaleString("en-IN", {
												dateStyle: "medium",
												timeStyle: "short",
											})}
										</p>
									</div>
									{!n.isRead && (
										<button
											className="mt-1 shrink-0 text-[#1a3c5e] text-xs hover:underline"
											onClick={() => markRead({ id: n.id })}
											type="button"
										>
											Mark read
										</button>
									)}
								</div>
							))}
						</div>
					)}
				</CardContent>
			</Card>
		</div>
	);
}
