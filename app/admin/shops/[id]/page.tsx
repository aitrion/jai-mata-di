import Link from "next/link";
import { notFound } from "next/navigation";
import { getAdminUser } from "@/lib/auth/session";
import { getShopById } from "@/lib/db/shops";
import { getLedger } from "@/lib/db/ledger";
import AccessDenied from "@/components/admin/AccessDenied";
import ShopKhata from "@/components/admin/ShopKhata";
import { KhataSummary } from "@/components/customer/khata";
import { Icon } from "@/components/customer/icons";

export const metadata = { title: "Shop khata" };
export const dynamic = "force-dynamic";

export default async function ShopKhataPage({ params }: { params: Promise<{ id: string }> }) {
	if (!(await getAdminUser())) return <AccessDenied />;

	const { id } = await params;
	const shop = await getShopById(id);
	if (!shop) notFound();
	const ledger = await getLedger(shop.id);

	return (
		<div className="max-w-wrap container-px space-y-5 py-6 sm:space-y-6 sm:py-10">
			<div>
				<Link href="/admin/shops" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
					<span aria-hidden>←</span> All shops
				</Link>
				<div className="mt-3 flex flex-wrap items-start justify-between gap-4">
					<div className="flex min-w-0 items-center gap-4">
						<span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-primary to-secondary text-xl font-bold text-white shadow-md">
							{shop.name.trim().charAt(0).toUpperCase() || "?"}
						</span>
						<div className="min-w-0">
							<h1 className="truncate font-bold tracking-tight text-slate-900" style={{ fontSize: "clamp(1.5rem, 2.5vw + 0.75rem, 2.125rem)", lineHeight: 1.15 }}>
								{shop.name}
							</h1>
							<p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
								{shop.owner_name && <span>{shop.owner_name}</span>}
								{shop.phone && (
									<a href={`tel:${shop.phone.replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-1 hover:text-primary">
										<Icon name="phone" className="h-3.5 w-3.5" /> {shop.phone}
									</a>
								)}
								{shop.gst_number && <span className="font-mono text-xs leading-5">GSTIN {shop.gst_number}</span>}
							</p>
							{shop.address && <p className="mt-0.5 text-sm text-slate-500">{shop.address}</p>}
						</div>
					</div>
					<span
						className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${shop.userId ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}
					>
						<Icon name={shop.userId ? "eye" : "lock"} className="h-3.5 w-3.5" />
						{shop.userId ? "Shop can see this khata (read-only)" : "No login: only you see this"}
					</span>
				</div>
			</div>

			<KhataSummary billed={ledger.billed} paid={ledger.paid} balance={ledger.balance} unbilledOrders={ledger.unbilledOrders} />
			<ShopKhata shopId={shop.id} entries={ledger.entries} balance={ledger.balance} />
		</div>
	);
}
