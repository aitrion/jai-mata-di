"use client";

import { useState } from "react";
import Link from "next/link";
import type { Bill } from "@/lib/db/bills";
import type { LedgerEntry } from "@/lib/db/ledger";
import type { Order, Shop } from "@/lib/types";
import { KhataSummary, KhataTable } from "./khata";
import BillsTab from "./BillsTab";
import OrdersTab from "./OrdersTab";
import ProfileTab from "./ProfileTab";
import PasswordTab from "./PasswordTab";

export type DashboardTab = "bills" | "khata" | "orders" | "profile" | "password";

export type DashboardOrder = {
	id: string;
	createdAt: string;
	status: Order["status"];
	total: number;
	items: { name: string; qty: number; price: number }[];
};

type Props = {
	email: string;
	shop: Shop;
	summary: { billed: number; paid: number; balance: number };
	entries: LedgerEntry[];
	bills: Bill[];
	orders: DashboardOrder[];
	initialTab: DashboardTab;
};

const TAB_LABELS: { id: DashboardTab; label: string }[] = [
	{ id: "bills", label: "Bills" },
	{ id: "khata", label: "Khata" },
	{ id: "orders", label: "Orders" },
	{ id: "profile", label: "Profile" },
	{ id: "password", label: "Password" },
];

export default function CustomerDashboard({ email, shop, summary, entries, bills, orders, initialTab }: Props) {
	const [tab, setTab] = useState<DashboardTab>(initialTab);

	const choose = (t: DashboardTab) => {
		setTab(t);
		// Keep the tab in the address so a refresh (or a shared link) opens the same tab.
		window.history.replaceState(null, "", t === "bills" ? "/dashboard" : `/dashboard?tab=${t}`);
	};

	return (
		<div className="max-w-wrap container-px space-y-6 py-6 sm:py-10">
			<div className="flex flex-wrap items-end justify-between gap-3">
				<div>
					<p className="text-sm font-medium text-primary">My dashboard</p>
					<h1 className="mt-1 font-bold tracking-tight text-slate-900" style={{ fontSize: "clamp(1.5rem, 2.5vw + 0.75rem, 2.125rem)", lineHeight: 1.15 }}>{shop.name}</h1>
					<p className="mt-1 text-sm text-slate-600">{email}</p>
				</div>
				<Link href="/shop" className="btn btn-outline px-4 py-2 text-sm">
					Browse products
				</Link>
			</div>

			<KhataSummary {...summary} />

			<div role="tablist" aria-label="Dashboard sections" className="-mx-4 flex gap-1 overflow-x-auto border-b border-slate-200 px-4 sm:mx-0 sm:px-0">
				{TAB_LABELS.map((t) => (
					<button
						key={t.id}
						role="tab"
						type="button"
						aria-selected={tab === t.id}
						onClick={() => choose(t.id)}
						className={`-mb-px shrink-0 border-b-2 px-4 py-3 text-sm font-semibold transition ${
							tab === t.id ? "border-primary text-primary" : "border-transparent text-slate-500 hover:text-slate-800"
						}`}
					>
						{t.label}
						{t.id === "bills" && bills.length > 0 && <span className="ml-1.5 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{bills.length}</span>}
						{t.id === "orders" && orders.length > 0 && <span className="ml-1.5 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{orders.length}</span>}
					</button>
				))}
			</div>

			<div role="tabpanel">
				{tab === "bills" && <BillsTab bills={bills} />}
				{tab === "khata" && (
					<div className="space-y-3">
						<p className="text-sm text-slate-600">Every bill adds to your balance and every payment Jai Mata Di records takes it off. Newest first.</p>
						<KhataTable entries={entries} />
					</div>
				)}
				{tab === "orders" && <OrdersTab orders={orders} />}
				{tab === "profile" && <ProfileTab shop={shop} email={email} />}
				{tab === "password" && <PasswordTab email={email} />}
			</div>
		</div>
	);
}
