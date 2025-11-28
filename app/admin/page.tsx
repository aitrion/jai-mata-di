import { cookies } from "next/headers";
import { getUserById } from "@/lib/db/users";
import DashboardStats from "@/components/admin/dashboard/DashboardStats";
import QuickActions, { QuickAction } from "@/components/admin/QuickActions";
import LogoutButton from "@/components/LogoutButton";
import AccessDenied from "@/components/admin/AccessDenied";

export const metadata = { title: "Admin" };

export default async function AdminPage() {
	const cookiesList = await cookies();
	const userId = cookiesList.get("userId")?.value;
	const role = cookiesList.get("role")?.value;

	// Verify user exists and is admin
	if (!userId || role !== "admin") {
		return <AccessDenied />;
	}

	// Double-check in database
	const user = await getUserById(userId);
	if (!user || user.role !== "admin") {
		return <AccessDenied />;
	}

	const quickActions: QuickAction[] = [
		{
			title: "Products",
			description: "Create, update, and remove products from your catalog.",
			href: "/admin/products",
			icon: (
				<svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
				</svg>
			),
			gradient: "from-blue-500 to-cyan-500",
			bgGradient: "from-blue-50 to-cyan-50",
		},
		{
			title: "Inventory",
			description: "View stock levels, inventory value, and manage quantities.",
			href: "/admin/inventory",
			icon: (
				<svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
				</svg>
			),
			gradient: "from-green-500 to-emerald-500",
			bgGradient: "from-green-50 to-emerald-50",
		},
		{
			title: "Shops",
			description: "Manage registered shops, contacts, and customer information.",
			href: "/admin/shops",
			icon: (
				<svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
				</svg>
			),
			gradient: "from-purple-500 to-pink-500",
			bgGradient: "from-purple-50 to-pink-50",
		},
		{
			title: "Orders",
			description: "Review, update order statuses, and track deliveries.",
			href: "/admin/orders",
			icon: (
				<svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
				</svg>
			),
			gradient: "from-orange-500 to-red-500",
			bgGradient: "from-orange-50 to-red-50",
		},
		{
			title: "Bill Generator",
			description: "Create and print professional invoices with GST calculations.",
			href: "/admin/bills",
			icon: (
				<svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
				</svg>
			),
			gradient: "from-teal-500 to-cyan-500",
			bgGradient: "from-teal-50 to-cyan-50",
		},
		{
			title: "All Bills",
			description: "View, search, and manage all generated invoices and bills.",
			href: "/admin/bills/list",
			icon: (
				<svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
				</svg>
			),
			gradient: "from-indigo-500 to-violet-500",
			bgGradient: "from-indigo-50 to-violet-50",
		},
	];

	return (
		<div className="max-w-wrap container-px py-8 sm:py-12">
			{/* Header */}
			<div className="mb-8 sm:mb-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
				<div>
					<h1 className="heading-underline text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-black mb-3">
						Admin Panel
					</h1>
					<p className="mt-2 text-base sm:text-lg text-black font-medium max-w-2xl">
						Manage your business operations and track performance metrics in real-time.
					</p>
				</div>
				<LogoutButton />
			</div>

			{/* Dashboard Stats */}
			<DashboardStats />

			{/* Quick Actions */}
			<QuickActions actions={quickActions} />
		</div>
	);
}
