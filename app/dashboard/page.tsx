import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { getOrCreateShopForUser } from "@/lib/db/shops";
import { getLedger } from "@/lib/db/ledger";
import { listOrders } from "@/lib/db/orders";
import { getBillsForOrders } from "@/lib/db/bills";
import { getProductLabels } from "@/lib/db/products";
import CustomerDashboard, { type DashboardOrder } from "@/components/customer/CustomerDashboard";
import { DASHBOARD_TABS, type DashboardTab } from "@/components/customer/tabs";

export const metadata = { title: "My dashboard", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/** Older links used separate profile and password tabs; both now live under "account". */
const LEGACY: Record<string, DashboardTab> = { profile: "account", password: "account" };

/** A customer's own dashboard: overview, bills, khata, orders and account. Read-only except orders and their own profile. */
export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
	const user = await getSessionUser();
	if (!user) redirect("/account");
	if (user.role === "admin") redirect("/admin");

	const shop = await getOrCreateShopForUser(user);
	const [ledger, orderPage] = await Promise.all([getLedger(shop.id), listOrders({ shopId: shop.id, pageSize: 100 })]);
	const [labels, billFor] = await Promise.all([
		getProductLabels(orderPage.items.flatMap((o) => o.items.map((i) => i.productId))),
		getBillsForOrders(orderPage.items.map((o) => o.id)),
	]);
	const orders: DashboardOrder[] = orderPage.items.map((o) => ({
		id: o.id,
		createdAt: o.createdAt,
		status: o.status,
		total: o.total,
		bill: billFor.get(o.id) ?? null,
		items: o.items.map((i) => ({ name: labels.get(i.productId) ?? "Product no longer listed", qty: i.qty, price: i.price })),
	}));

	const { tab = "" } = await searchParams;
	const initialTab = (DASHBOARD_TABS as readonly string[]).includes(tab) ? (tab as DashboardTab) : (LEGACY[tab] ?? "home");
	return (
		<CustomerDashboard
			email={user.email}
			shop={shop}
			summary={{ billed: ledger.billed, paid: ledger.paid, balance: ledger.balance, unbilledOrders: ledger.unbilledOrders }}
			entries={ledger.entries}
			bills={ledger.bills}
			orders={orders}
			olderOrders={Math.max(0, orderPage.totalCount - orderPage.items.length)}
			initialTab={initialTab}
			focusPassword={tab === "password"}
		/>
	);
}
