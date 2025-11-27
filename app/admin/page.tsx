import { cookies } from "next/headers";
import Link from "next/link";
import { getUserById } from "@/lib/db/users";
import DashboardStats from "@/components/DashboardStats";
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
	return (
		<div className="max-w-wrap container-px py-12">
			<div className="mb-8 flex items-center justify-between">
				<div>
					<h1 className="heading-underline text-[--text-h1] font-semibold tracking-wide text-[--color-darktext]">Admin Panel</h1>
					<p className="mt-2 text-[--color-muted]">Manage your business operations and track performance.</p>
				</div>
				<LogoutButton />
			</div>

			{/* Dashboard Stats */}
			<DashboardStats />

			{/* Management Cards */}
			<div className="mt-8">
				<h2 className="text-xl font-bold text-black mb-4">Quick Actions</h2>
				<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
				<div className="card p-6 flex flex-col">
					<h2 className="font-bold text-lg text-black mb-2">Products</h2>
					<p className="text-sm text-black flex-grow mb-4 leading-relaxed">Create, update, and remove products.</p>
					<Link className="btn btn-primary mt-auto w-full text-center" href="/admin/products">Manage Products</Link>
				</div>
				<div className="card p-6 flex flex-col">
					<h2 className="font-bold text-lg text-black mb-2">Inventory</h2>
					<p className="text-sm text-black flex-grow mb-4 leading-relaxed">View stock levels and inventory value.</p>
					<Link className="btn btn-primary mt-auto w-full text-center" href="/admin/inventory">View Inventory</Link>
				</div>
				<div className="card p-6 flex flex-col">
					<h2 className="font-bold text-lg text-black mb-2">Shops</h2>
					<p className="text-sm text-black flex-grow mb-4 leading-relaxed">Manage registered shops and contacts.</p>
					<Link className="btn btn-primary mt-auto w-full text-center" href="/admin/shops">Manage Shops</Link>
				</div>
				<div className="card p-6 flex flex-col">
					<h2 className="font-bold text-lg text-black mb-2">Orders</h2>
					<p className="text-sm text-black flex-grow mb-4 leading-relaxed">Review and update order statuses.</p>
					<Link className="btn btn-primary mt-auto w-full text-center" href="/admin/orders">Manage Orders</Link>
				</div>
				<div className="card p-6 flex flex-col">
					<h2 className="font-bold text-lg text-black mb-2">Bill Generator</h2>
					<p className="text-sm text-black flex-grow mb-4 leading-relaxed">Create and print invoices with GST calculations.</p>
					<Link className="btn btn-primary mt-auto w-full text-center" href="/admin/bills">Generate Bill</Link>
				</div>
				<div className="card p-6 flex flex-col">
					<h2 className="font-bold text-lg text-black mb-2">All Bills</h2>
					<p className="text-sm text-black flex-grow mb-4 leading-relaxed">View and manage all generated invoices.</p>
					<Link className="btn btn-primary mt-auto w-full text-center" href="/admin/bills/list">View All Bills</Link>
				</div>
				</div>
			</div>
		</div>
	);
}
