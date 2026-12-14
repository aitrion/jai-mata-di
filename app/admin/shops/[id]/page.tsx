import Link from "next/link";
import { notFound } from "next/navigation";
import { getAdminUser } from "@/lib/auth/session";
import { getShopById } from "@/lib/db/shops";
import { getLedger } from "@/lib/db/ledger";
import AccessDenied from "@/components/admin/AccessDenied";
import ShopKhata from "@/components/admin/ShopKhata";
import { KhataSummary } from "@/components/customer/khata";

export const metadata = { title: "Shop khata" };
export const dynamic = "force-dynamic";

export default async function ShopKhataPage({ params }: { params: Promise<{ id: string }> }) {
	if (!(await getAdminUser())) return <AccessDenied />;

	const { id } = await params;
	const shop = await getShopById(id);
	if (!shop) notFound();
	const ledger = await getLedger(shop.id);

	return (
		<div className="max-w-wrap container-px space-y-6 py-6 sm:py-10">
			<div>
				<Link href="/admin/shops" className="text-sm font-medium text-primary hover:underline">
					← All shops
				</Link>
				<h1 className="mt-2 font-bold tracking-tight text-slate-900" style={{ fontSize: "clamp(1.5rem, 2.5vw + 0.75rem, 2.125rem)", lineHeight: 1.15 }}>{shop.name}</h1>
				<p className="mt-1 text-sm text-slate-600">
					{[shop.owner_name, shop.phone, shop.address].filter(Boolean).join(" · ")}
					{shop.gst_number && <> · GSTIN <span className="font-mono">{shop.gst_number}</span></>}
				</p>
				<p className="mt-1 text-xs text-slate-500">
					{shop.userId ? "This shop can see its bills and khata in its own dashboard." : "This shop has no login, so only you see this khata."}
				</p>
			</div>

			<KhataSummary billed={ledger.billed} paid={ledger.paid} balance={ledger.balance} />
			<ShopKhata shopId={shop.id} entries={ledger.entries} balance={ledger.balance} />
		</div>
	);
}
