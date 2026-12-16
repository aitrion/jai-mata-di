"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { T } from "@/components/i18n/T";
import { formatINR } from "@/lib/billing";
import { useLang, tr } from "@/lib/i18n-client";
import { formatDay, formatTime } from "@/lib/khata";
import type { Bill } from "@/lib/db/bills";
import type { LedgerEntry } from "@/lib/db/ledger";
import type { Order, Shop } from "@/lib/types";
import { entryLabel, KhataLedger, KhataSummary } from "./khata";
import { Icon, type IconName } from "./icons";
import BillsTab from "./BillsTab";
import ShopBillingTab from "./billing/ShopBillingTab";
import OrdersTab, { OrderStatusChip } from "./OrdersTab";
import ProfileTab from "./ProfileTab";
import PasswordTab from "./PasswordTab";

import type { DashboardTab } from "./tabs";

export type { DashboardTab };

export type DashboardOrder = {
	id: string;
	createdAt: string;
	status: Order["status"];
	total: number;
	/** The bill Jai Mata Di made from this order, once there is one. */
	bill: { id: string; billNumber: string } | null;
	items: { name: string; qty: number; price: number }[];
};

type Props = {
	email: string;
	shop: Shop;
	summary: { billed: number; paid: number; balance: number; unbilledOrders: number };
	entries: LedgerEntry[];
	bills: Bill[];
	orders: DashboardOrder[];
	/** Orders older than the ones loaded (only the latest 100 are shown). */
	olderOrders?: number;
	initialTab: DashboardTab;
	focusPassword?: boolean;
};

const TABS: { id: DashboardTab; label: string; labelHi: string; short: string; shortHi: string; icon: IconName }[] = [
	{ id: "home", label: "Overview", labelHi: "सारांश", short: "Home", shortHi: "होम", icon: "home" },
	{ id: "orders", label: "Orders", labelHi: "ऑर्डर", short: "Orders", shortHi: "ऑर्डर", icon: "orders" },
	{ id: "khata", label: "Khata", labelHi: "खाता", short: "Khata", shortHi: "खाता", icon: "khata" },
	{ id: "bills", label: "Bills", labelHi: "बिल", short: "Bills", shortHi: "बिल", icon: "bill" },
	{ id: "billing", label: "Make bills", labelHi: "बिल बनाएँ", short: "Billing", shortHi: "बिलिंग", icon: "calculator" },
	{ id: "account", label: "Account", labelHi: "अकाउंट", short: "Account", shortHi: "अकाउंट", icon: "user" },
];

export default function CustomerDashboard({ email, shop, summary, entries, bills, orders, olderOrders = 0, initialTab, focusPassword }: Props) {
	const lang = useLang();
	const [tab, setTab] = useState<DashboardTab>(initialTab);
	const [openBillId, setOpenBillId] = useState<string | null>(null);
	// Bumped to open the "new order" form from anywhere (header button, overview).
	const [composeKey, setComposeKey] = useState(0);

	const choose = (t: DashboardTab) => {
		setTab(t);
		// Keep the tab in the address so a refresh (or a shared link) opens the same tab.
		window.history.replaceState(null, "", t === "home" ? "/dashboard" : `/dashboard?tab=${t}`);
		window.scrollTo({ top: 0, behavior: "smooth" });
	};
	const newOrder = () => {
		setComposeKey((k) => k + 1);
		choose("orders");
	};
	const openBill = (id: string) => {
		setOpenBillId(id);
		choose("bills");
	};

	useEffect(() => {
		if (focusPassword) document.getElementById("password")?.scrollIntoView({ block: "start" });
	}, [focusPassword]);

	const pending = orders.filter((o) => o.status === "pending" || o.status === "confirmed" || o.status === "shipped").length;
	const greetName = shop.owner_name?.trim() || shop.name;
	const counts: Partial<Record<DashboardTab, number>> = { orders: pending, bills: bills.length };
	const current = TABS.find((t) => t.id === tab);

	return (
		<div className="bg-linear-to-b from-sky-50/60 via-slate-50 to-slate-50">
			<div className="max-w-wrap container-px space-y-5 pb-8 pt-5 sm:space-y-6 sm:pt-8 md:pb-12">
				{/* Phones: a slim title on every tab but the overview, so the content starts higher up */}
				{tab !== "home" && (
					<div className="flex items-center justify-between gap-3 md:hidden">
						<p className="font-bold text-slate-900" style={{ fontSize: "1.375rem", lineHeight: 1.2 }}>
							{current && <T en={current.label} hi={current.labelHi} />}
						</p>
						<p className="truncate text-sm text-slate-500">{shop.name}</p>
					</div>
				)}

				{/* Welcome header */}
				<section className={`${tab !== "home" ? "hidden md:block" : ""} relative overflow-hidden rounded-3xl bg-linear-to-br from-[#0A7BBF] via-[#0b8bc4] to-[#0E9EC4] p-5 text-white shadow-xl shadow-sky-700/15 sm:p-7`}>
					<div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-white/10" />
					<div className="pointer-events-none absolute -bottom-24 right-24 h-48 w-48 rounded-full bg-white/5" />
					<div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
						<div className="flex min-w-0 items-center gap-4">
							<span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-2xl font-bold ring-1 ring-white/25 backdrop-blur sm:h-16 sm:w-16">
								{shop.name.trim().charAt(0).toUpperCase() || "?"}
							</span>
							<div className="min-w-0">
								<p className="text-sm text-white/80">
									<T en="Namaste" hi="नमस्ते" />, {greetName}
								</p>
								<h1 className="truncate font-bold tracking-tight" style={{ fontSize: "clamp(1.375rem, 2vw + 0.875rem, 2rem)", lineHeight: 1.2, color: "#fff" }}>
									{shop.name}
								</h1>
								<p className="mt-0.5 truncate text-sm text-white/75">{email}</p>
							</div>
						</div>
						<div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0">
							<button
								type="button"
								onClick={newOrder}
								className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-[#0A7BBF] shadow-sm transition hover:bg-sky-50"
							>
								<Icon name="plus" className="h-4 w-4" /> <T en="New order" hi="नया ऑर्डर" />
							</button>
							<Link
								href="/shop"
								className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white/10 px-4 text-sm font-semibold text-white ring-1 ring-white/40 transition hover:bg-white/20"
							>
								<Icon name="store" className="h-4 w-4" />
								<span className="sm:hidden">
									<T en="Products" hi="उत्पाद" />
								</span>
								<span className="hidden sm:inline">
									<T en="Browse products" hi="उत्पाद देखें" />
								</span>
							</Link>
						</div>
					</div>
				</section>

				{/* Tabs: a bar on tablets and computers, a bottom bar on phones */}
				<nav aria-label={tr(lang, "Dashboard sections", "डैशबोर्ड के हिस्से")} className="sticky top-[5.75rem] z-30 hidden md:block">
					<div role="tablist" className="flex gap-1 rounded-2xl bg-white/90 p-1.5 shadow-sm ring-1 ring-slate-200/80 backdrop-blur">
						{TABS.map((t) => (
							<button
								key={t.id}
								role="tab"
								type="button"
								aria-selected={tab === t.id}
								onClick={() => choose(t.id)}
								className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
									tab === t.id ? "bg-slate-900 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
								}`}
							>
								<Icon name={t.icon} className="h-4.5 w-4.5" />
								<T en={t.label} hi={t.labelHi} />
								{!!counts[t.id] && (
									<span className={`rounded-full px-2 py-0.5 text-xs ${tab === t.id ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"}`}>{counts[t.id]}</span>
								)}
							</button>
						))}
					</div>
				</nav>

				<div role="tabpanel" aria-label={current && tr(lang, current.label, current.labelHi)}>
					{tab === "home" && <Overview summary={summary} entries={entries} orders={orders} onGo={choose} onNewOrder={newOrder} onOpenBill={openBill} />}
					{tab === "orders" && <OrdersTab key={composeKey} orders={orders} olderHidden={olderOrders} startOrdering={composeKey > 0 || orders.length === 0} onOpenBill={openBill} />}
					{tab === "khata" && (
						<div className="space-y-5">
							<KhataSummary {...summary} />
							<p className="flex items-start gap-2 rounded-2xl bg-white px-4 py-3 text-sm text-slate-600 ring-1 ring-slate-200/80">
								<Icon name="eye" className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
								<T
									en="Bills, delivered orders and amounts due add to your balance; payments take it off. Only Jai Mata Di can add or change entries. Call us if something looks wrong."
									hi="बिल, डिलीवर हुए ऑर्डर और बकाया रकम आपके बैलेंस में जुड़ते हैं; भुगतान से बैलेंस घटता है। एंट्री सिर्फ़ जय माता दी ही जोड़ या बदल सकते हैं। कुछ गलत लगे तो हमें कॉल करें।"
								/>
							</p>
							<KhataLedger
								entries={entries}
								emptyText={<T en="Nothing in your khata yet. Bills and payments will show up here." hi="आपके खाते में अभी कुछ नहीं है। बिल और भुगतान यहाँ दिखेंगे।" />}
							/>
						</div>
					)}
					{tab === "bills" && <BillsTab bills={bills} openId={openBillId} onOpenChange={setOpenBillId} />}
					{tab === "billing" && <ShopBillingTab shop={shop} email={email} onGoAccount={() => choose("account")} />}
					{tab === "account" && (
						<div className="grid items-start gap-5 lg:grid-cols-[1.35fr_1fr]">
							<ProfileTab shop={shop} email={email} />
							<PasswordTab email={email} />
						</div>
					)}
				</div>
			</div>

			{/* Phone bottom bar */}
			<nav
				aria-label={tr(lang, "Dashboard sections", "डैशबोर्ड के हिस्से")}
				data-bottom-nav
				className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(15,23,42,0.06)] backdrop-blur md:hidden"
			>
				<div role="tablist" className="mx-auto grid max-w-lg grid-cols-6">
					{TABS.map((t) => (
						<button
							key={t.id}
							role="tab"
							type="button"
							aria-selected={tab === t.id}
							onClick={() => choose(t.id)}
							className={`relative flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold transition ${tab === t.id ? "text-[#0A7BBF]" : "text-slate-500"}`}
						>
							{tab === t.id && <span className="absolute top-0 h-0.5 w-8 rounded-full bg-[#0A7BBF]" />}
							<span className="relative">
								<Icon name={t.icon} className="h-6 w-6" />
								{t.id === "orders" && !!counts.orders && (
									<span className="absolute -right-2 -top-1 min-w-4 rounded-full bg-rose-500 px-1 text-center text-[10px] leading-4 text-white">{counts[t.id]}</span>
								)}
							</span>
							<T en={t.short} hi={t.shortHi} />
						</button>
					))}
				</div>
			</nav>
		</div>
	);
}

/* ------------------------------------------------------------------ */

function Overview({
	summary,
	entries,
	orders,
	onGo,
	onNewOrder,
	onOpenBill,
}: {
	summary: Props["summary"];
	entries: LedgerEntry[];
	orders: DashboardOrder[];
	onGo: (t: DashboardTab) => void;
	onNewOrder: () => void;
	onOpenBill: (id: string) => void;
}) {
	const recent = entries.slice(0, 5);
	const recentOrders = orders.slice(0, 3);
	return (
		<div className="space-y-5">
			<KhataSummary {...summary} />

			<div className="grid gap-5 lg:grid-cols-2">
				<Card
					title={<T en="Recent activity" hi="हाल का लेन-देन" />}
					action={entries.length > 0 ? { label: <T en="Full khata" hi="पूरा खाता" />, onClick: () => onGo("khata") } : undefined}
				>
					{recent.length === 0 ? (
						<Empty icon="khata" text={<T en="No bills or payments yet." hi="अभी कोई बिल या भुगतान नहीं है।" />} />
					) : (
						<ul className="divide-y divide-slate-100">
							{recent.map((e) => {
								const owed = e.debit > 0;
								return (
									<li key={`${e.type}-${e.id}`} className="flex items-center gap-3 py-3">
										<span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${owed ? "bg-rose-50 text-rose-600" : "bg-emerald-50 text-emerald-600"}`}>
											<Icon name={owed ? "arrowUp" : "arrowDown"} className="h-4 w-4" />
										</span>
										<div className="min-w-0 flex-1">
											<p className="truncate text-sm font-semibold text-slate-900">{entryLabel(e)}</p>
											<p className="text-xs text-slate-500">
												{formatDay(e.at)}
												{e.timed && <> · {formatTime(e.at)}</>}
											</p>
										</div>
										<p className={`text-sm font-bold tabular-nums ${owed ? "text-rose-600" : "text-emerald-600"}`}>
											{owed ? "+" : "−"}
											{formatINR(owed ? e.debit : e.credit)}
										</p>
									</li>
								);
							})}
						</ul>
					)}
				</Card>

				<Card
					title={<T en="Recent orders" hi="हाल के ऑर्डर" />}
					action={orders.length > 0 ? { label: <T en="All orders" hi="सभी ऑर्डर" />, onClick: () => onGo("orders") } : undefined}
				>
					{recentOrders.length === 0 ? (
						<div className="flex flex-col items-center py-6 text-center">
							<Empty icon="orders" text={<T en="You haven't ordered yet." hi="आपने अभी तक कोई ऑर्डर नहीं किया है।" />} />
							<button type="button" onClick={onNewOrder} className="btn btn-primary mt-3">
								<T en="Place your first order" hi="अपना पहला ऑर्डर करें" />
							</button>
						</div>
					) : (
						<ul className="divide-y divide-slate-100">
							{recentOrders.map((o) => (
								<li key={o.id} className="flex items-center gap-3 py-3">
									<div className="min-w-0 flex-1">
										<p className="text-sm font-semibold text-slate-900">
											#{o.id.slice(-6).toUpperCase()} <span className="font-normal text-slate-500">
												· <T en={`${o.items.length} item${o.items.length === 1 ? "" : "s"}`} hi={`${o.items.length} आइटम`} />
											</span>
										</p>
										<p className="text-xs text-slate-500">{formatDay(o.createdAt)}</p>
									</div>
									<div className="flex flex-col items-end gap-1">
										<p className="text-sm font-bold tabular-nums text-slate-900">{formatINR(o.total)}</p>
										{o.bill ? (
											<button type="button" onClick={() => onOpenBill(o.bill!.id)} className="text-xs font-semibold text-primary hover:underline">
												<T en="View bill" hi="बिल देखें" />
											</button>
										) : (
											<OrderStatusChip status={o.status} small />
										)}
									</div>
								</li>
							))}
						</ul>
					)}
				</Card>
			</div>

			<div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
				{(
					[
						["orders", "New order", "नया ऑर्डर", "plus", onNewOrder],
						["khata", "My khata", "मेरा खाता", "khata", () => onGo("khata")],
						["bills", "My bills", "मेरे बिल", "bill", () => onGo("bills")],
						["billing", "Make a bill", "बिल बनाएँ", "calculator", () => onGo("billing")],
					] as const
				).map(([id, label, labelHi, icon, onClick]) => (
					<button
						key={id}
						type="button"
						onClick={onClick}
						className="group flex items-center gap-3 rounded-2xl bg-white p-4 text-left shadow-sm ring-1 ring-slate-200/80 transition hover:-translate-y-0.5 hover:shadow-md"
					>
						<span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-[#0A7BBF] transition group-hover:bg-[#0A7BBF] group-hover:text-white">
							<Icon name={icon} />
						</span>
						<span className="text-sm font-semibold text-slate-800">
							<T en={label} hi={labelHi} />
						</span>
					</button>
				))}
			</div>
		</div>
	);
}

function Card({ title, action, children }: { title: ReactNode; action?: { label: ReactNode; onClick: () => void }; children: React.ReactNode }) {
	return (
		<section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-6">
			<div className="mb-1 flex items-center justify-between gap-3">
				<h2 className="font-semibold text-slate-900" style={{ fontSize: "1.0625rem", lineHeight: 1.4 }}>
					{title}
				</h2>
				{action && (
					<button type="button" onClick={action.onClick} className="inline-flex items-center gap-0.5 text-sm font-semibold text-primary hover:underline">
						{action.label} <Icon name="chevronRight" className="h-4 w-4" />
					</button>
				)}
			</div>
			{children}
		</section>
	);
}

function Empty({ icon, text }: { icon: IconName; text: ReactNode }) {
	return (
		<div className="flex flex-col items-center py-6 text-center">
			<span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
				<Icon name={icon} />
			</span>
			<p className="mt-2 text-sm text-slate-500">{text}</p>
		</div>
	);
}
