"use client";
import {
	BarChart3Icon,
	BellIcon,
	CarIcon,
	ClockIcon,
	LayoutDashboardIcon,
	MapPinIcon,
	MessageSquareIcon,
	ParkingSquareIcon,
	TagIcon,
	UserIcon,
	UsersIcon,
	WalletIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NavUser } from "@/components/nav-user";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarGroup,
	SidebarGroupLabel,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "@/components/ui/sidebar";

type NavItem = { title: string; url: string; icon: React.ElementType };
type NavGroup = { title: string; items: NavItem[] };

const customerNav: NavGroup[] = [
	{
		title: "Overview",
		items: [
			{
				title: "Dashboard",
				url: "/Customer/dashboard",
				icon: LayoutDashboardIcon,
			},
		],
	},
	{
		title: "Parking",
		items: [
			{ title: "Find Slots", url: "/Customer/slots", icon: MapPinIcon },
			{ title: "My Bookings", url: "/Customer/bookings", icon: CarIcon },
		],
	},
	{
		title: "Finance",
		items: [{ title: "Payments", url: "/Customer/payments", icon: WalletIcon }],
	},
	{
		title: "Activity",
		items: [
			{ title: "History", url: "/Customer/history", icon: ClockIcon },
			{ title: "Feedback", url: "/Customer/feedback", icon: MessageSquareIcon },
		],
	},
	{
		title: "Account",
		items: [
			{
				title: "Notifications",
				url: "/Customer/notifications",
				icon: BellIcon,
			},
			{ title: "Profile", url: "/Customer/profile", icon: UserIcon },
		],
	},
];

const ownerNav: NavGroup[] = [
	{
		title: "Overview",
		items: [
			{
				title: "Dashboard",
				url: "/Owner/dashboard",
				icon: LayoutDashboardIcon,
			},
		],
	},
	{
		title: "Manage",
		items: [
			{ title: "Slots", url: "/Owner/slots", icon: ParkingSquareIcon },
			{ title: "Bookings", url: "/Owner/bookings", icon: CarIcon },
			{ title: "Customers", url: "/Owner/customers", icon: UsersIcon },
		],
	},
	{
		title: "Finance",
		items: [
			{ title: "Payments", url: "/Owner/payments", icon: WalletIcon },
			{ title: "Pricing", url: "/Owner/pricing", icon: TagIcon },
		],
	},
	{
		title: "Insights",
		items: [{ title: "Reports", url: "/Owner/reports", icon: BarChart3Icon }],
	},
	{
		title: "Account",
		items: [
			{ title: "Notifications", url: "/Owner/notifications", icon: BellIcon },
			{ title: "Profile", url: "/Owner/profile", icon: UserIcon },
		],
	},
];

export function AppSidebar({
	user,
}: {
	user: { name: string; email: string; avatar: string; role: string };
}) {
	const pathname = usePathname();
	const nav = user.role === "customer" ? customerNav : ownerNav;

	return (
		<Sidebar collapsible="icon">
			<SidebarHeader>
				<SidebarMenu>
					<SidebarMenuItem>
						<SidebarMenuButton asChild size="lg">
							<Link
								href={
									user.role === "customer"
										? "/Customer/dashboard"
										: "/Owner/dashboard"
								}
							>
								<div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1a3c5e] text-white">
									<ParkingSquareIcon className="h-4 w-4" />
								</div>
								<div className="grid flex-1 text-left text-sm leading-tight">
									<span className="truncate font-semibold text-[#1a3c5e]">
										ParkEase
									</span>
									<span className="truncate text-muted-foreground text-xs capitalize">
										{user.role === "customer" ? "Customer" : "Owner"}
									</span>
								</div>
							</Link>
						</SidebarMenuButton>
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarHeader>

			<SidebarContent>
				{nav.map((group) => (
					<SidebarGroup key={group.title}>
						<SidebarGroupLabel className="text-[10px] text-muted-foreground/70 uppercase tracking-wider">
							{group.title}
						</SidebarGroupLabel>
						<SidebarMenu>
							{group.items.map((item) => {
								const isActive =
									pathname === item.url || pathname.startsWith(`${item.url}/`);
								return (
									<SidebarMenuItem key={item.title}>
										<SidebarMenuButton
											asChild
											className={
												isActive
													? "bg-[#1a3c5e] text-white hover:bg-[#1a3c5e] hover:text-white"
													: ""
											}
											isActive={isActive}
										>
											<Link href={item.url}>
												<item.icon className="h-4 w-4" />
												<span>{item.title}</span>
											</Link>
										</SidebarMenuButton>
									</SidebarMenuItem>
								);
							})}
						</SidebarMenu>
					</SidebarGroup>
				))}
			</SidebarContent>

			<SidebarFooter>
				<NavUser user={user} />
			</SidebarFooter>
		</Sidebar>
	);
}
