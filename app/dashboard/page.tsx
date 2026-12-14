import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { getOrCreateShopForUser } from "@/lib/db/shops";
import { getLedger } from "@/lib/db/ledger";
import { listOrders } from "@/lib/db/orders";
import { getProductLabels } from "@/lib/db/products";
import CustomerDashboard, { type DashboardOrder, type DashboardTab } from "@/components/customer/CustomerDashboard";

export const metadata = { title: "My dashboard", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const TABS: DashboardTab[] = ["bills", "khata", "orders", "profile", "password"];

/** A customer's own dashboard: their bills, khata, orders, profile and password. */
export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
	const user = await getSessionUser();
	if (!user) redirect("/account");
	if (user.role === "admin") redirect("/admin");

	const shop = await getOrCreateShopForUser(user);
	const [ledger, orderPage] = await Promise.all([getLedger(shop.id), listOrders({ shopId: shop.id, pageSize: 100 })]);
	const labels = await getProductLabels(orderPage.items.flatMap((o) => o.items.map((i) => i.productId)));
	const orders: DashboardOrder[] = orderPage.items.map((o) => ({
		id: o.id,
		createdAt: o.createdAt,
		status: o.status,
		total: o.total,
		items: o.items.map((i) => ({ name: labels.get(i.productId) ?? "Product no longer listed", qty: i.qty, price: i.price })),
	}));

	const { tab } = await searchParams;
	return (
		<CustomerDashboard
			email={user.email}
			shop={shop}
			summary={{ billed: ledger.billed, paid: ledger.paid, balance: ledger.balance }}
			entries={ledger.entries}
			bills={ledger.bills}
			orders={orders}
			initialTab={TABS.includes(tab as DashboardTab) ? (tab as DashboardTab) : "bills"}
		/>
	);
}
