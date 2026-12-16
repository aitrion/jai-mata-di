"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { T } from "@/components/i18n/T";
import { formatINR } from "@/lib/billing";
import { useLang, tr } from "@/lib/i18n-client";
import { formatDay, formatTime } from "@/lib/khata";
import { billDay, calculateTodaySales, formatBillDate, type ShopBill } from "@/lib/shopBilling";
import type { Bill } from "@/lib/db/bills";
import type { LedgerEntry } from "@/lib/db/ledger";
import type { Order, Shop } from "@/lib/types";
import { entryLabel, KhataLedger, KhataSummary } from "./khata";
import { Icon, type IconName } from "./icons";
import BillsTab from "./BillsTab";
import ShopBillingTab, { type BillingView } from "./billing/ShopBillingTab";
import { WhatsAppIcon } from "./billing/ShopBillViewer";
import { useShopBills } from "./billing/useShopBills";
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

type TabInfo = { label: string; labelHi: string; icon: IconName; desc: string; descHi: string };

/** Every section, with the words shown in its heading. */
const TAB: Record<DashboardTab, TabInfo> = {
	home: { label: "Home", labelHi: "होम", icon: "home", desc: "", descHi: "" },
	billing: {
		label: "Make bills",
		labelHi: "बिल बनाएँ",
		icon: "calculator",
		desc: "Bills for your own customers, with a customer copy and a shop copy.",
		descHi: "अपने ग्राहकों के बिल, ग्राहक कॉपी और दुकान कॉपी के साथ।",
	},
	orders: { label: "Orders", labelHi: "ऑर्डर", icon: "orders", desc: "Order medicines from Jai Mata Di and follow each order.", descHi: "जय माता दी से दवाइयाँ मँगाएँ और हर ऑर्डर देखें।" },
	bills: { label: "Purchase bills", labelHi: "ख़रीद के बिल", icon: "bill", desc: "Bills Jai Mata Di made for your shop.", descHi: "जय माता दी ने आपकी दुकान के लिए जो बिल बनाए।" },
	khata: { label: "Khata", labelHi: "खाता", icon: "khata", desc: "What you bought from Jai Mata Di and what you paid.", descHi: "जय माता दी से क्या ख़रीदा और कितना चुकाया।" },
	account: { label: "Account", labelHi: "अकाउंट", icon: "user", desc: "Your shop details and password.", descHi: "दुकान की जानकारी और पासवर्ड।" },
};

/** Laptop sidebar: grouped by what the shopkeeper is doing. */
const SIDEBAR: { group?: [string, string]; tabs: DashboardTab[] }[] = [
	{ tabs: ["home"] },
	{ group: ["Sell to your customers", "अपने ग्राहकों को बेचें"], tabs: ["billing"] },
	{ group: ["Buy from Jai Mata Di", "जय माता दी से ख़रीदें"], tabs: ["orders", "bills", "khata"] },
	{ group: ["Your shop", "आपकी दुकान"], tabs: ["account"] },
];

const PHONE = "+918789853926";
const PHONE_SHOWN = "+91 87898 53926";

export default function CustomerDashboard({ email, shop, summary, entries, bills, orders, olderOrders = 0, initialTab, focusPassword }: Props) {
	const lang = useLang();
	const [tab, setTab] = useState<DashboardTab>(initialTab);
	const [openBillId, setOpenBillId] = useState<string | null>(null);
	// Bumped to open the "new order" form from anywhere (header button, overview).
	const [composeKey, setComposeKey] = useState(0);
	const [billingView, setBillingView] = useState<BillingView>("overview");
	const myBills = useShopBills(shop.id);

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
	/** Straight to the bill form, from the home page and the phone's middle button. */
	const makeBill = () => {
		setBillingView("new");
		choose("billing");
	};
	const openBill = (id: string) => {
		setOpenBillId(id);
		choose("bills");
	};

	useEffect(() => {
		if (focusPassword) document.getElementById("password")?.scrollIntoView({ block: "start" });
	}, [focusPassword]);

	const pending = orders.filter((o) => o.status === "pending" || o.status === "confirmed" || o.status === "shipped").length;
	const today = billDay({ createdAt: new Date().toISOString() });
	const billsToday = myBills.filter((b) => billDay(b) === today).length;
	const due = summary.balance > 0.005;

	/** Small note next to a section's name in the sidebar. */
	const badge = (t: DashboardTab): ReactNode => {
		if (t === "orders" && pending) return <Badge tone="rose">{pending}</Badge>;
		if (t === "bills" && bills.length) return <Badge>{bills.length}</Badge>;
		if (t === "billing" && billsToday) return <Badge tone="sky"><T en={`${billsToday} today`} hi={`आज ${billsToday}`} /></Badge>;
		if (t === "khata" && due) return <Badge tone="rose">{formatINR(summary.balance).replace(/\.00$/, "")}</Badge>;
		return null;
	};

	const info = TAB[tab];

	return (
		<div className="bg-linear-to-b from-sky-50/60 via-slate-50 to-slate-50">
			<div className="max-w-wrap container-px pb-8 pt-4 sm:pt-6 lg:flex lg:items-start lg:gap-8 lg:pb-12 lg:pt-8">
				{/* Laptop: sidebar */}
				<aside className="hidden w-64 shrink-0 lg:block">
					<div className="sticky top-24 space-y-4">
						<div className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-200/80">
							<span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-[#0A7BBF] to-[#0E9EC4] text-lg font-bold text-white">
								{shop.name.trim().charAt(0).toUpperCase() || "?"}
							</span>
							<div className="min-w-0">
								<p className="truncate font-semibold text-slate-900">{shop.name}</p>
								<p className="truncate text-xs text-slate-500">{shop.owner_name || email}</p>
							</div>
						</div>

						<nav aria-label={tr(lang, "Dashboard sections", "डैशबोर्ड के हिस्से")} className="rounded-2xl bg-white p-2 shadow-sm ring-1 ring-slate-200/80">
							<div role="tablist" aria-orientation="vertical">
								{SIDEBAR.map((s, i) => (
									<div key={i} className={i ? "mt-2 border-t border-slate-100 pt-2" : ""}>
										{s.group && (
											<p className="px-3 pb-1 pt-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
												<T en={s.group[0]} hi={s.group[1]} />
											</p>
										)}
										{s.tabs.map((t) => (
											<button
												key={t}
												type="button"
												role="tab"
												aria-selected={tab === t}
												onClick={() => choose(t)}
												className={`relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition ${
													tab === t ? "bg-sky-50 text-[#0A7BBF]" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
												}`}
											>
												{tab === t && <span className="absolute inset-y-2 left-0 w-1 rounded-full bg-[#0A7BBF]" />}
												<Icon name={TAB[t].icon} className="h-5 w-5 shrink-0" />
												<span className="min-w-0 flex-1 truncate">
													<T en={TAB[t].label} hi={TAB[t].labelHi} />
												</span>
												{badge(t)}
											</button>
										))}
									</div>
								))}
							</div>
						</nav>

						<HelpCard />
					</div>
				</aside>

				<div className="min-w-0 flex-1 space-y-5 sm:space-y-6">
					{tab === "home" ? (
						<Welcome shop={shop} onMakeBill={makeBill} onNewOrder={newOrder} />
					) : (
						<header className="flex items-start gap-3">
							<span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-[#0A7BBF] shadow-sm ring-1 ring-slate-200/80 sm:flex">
								<Icon name={info.icon} className="h-6 w-6" />
							</span>
							<div className="min-w-0">
								<h1 className="font-bold tracking-tight text-slate-900" style={{ fontSize: "clamp(1.375rem, 1vw + 1.1rem, 1.75rem)", lineHeight: 1.2 }}>
									<T en={info.label} hi={info.labelHi} />
								</h1>
								<p className="mt-0.5 text-sm text-slate-500">
									<T en={info.desc} hi={info.descHi} />
								</p>
							</div>
						</header>
					)}

					{/* Phones and tablets: khata and purchase bills share one place in the bottom bar */}
					{(tab === "khata" || tab === "bills") && (
						<div role="tablist" aria-label={tr(lang, "Khata and bills", "खाता और बिल")} className="grid grid-cols-2 gap-1 rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-slate-200/80 lg:hidden">
							{(["khata", "bills"] as const).map((t) => (
								<button
									key={t}
									type="button"
									role="tab"
									aria-selected={tab === t}
									onClick={() => choose(t)}
									className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold transition ${
										tab === t ? "bg-[#0A7BBF] text-white shadow-sm" : "text-slate-600 hover:bg-slate-100"
									}`}
								>
									<Icon name={TAB[t].icon} className="h-4 w-4" />
									{t === "bills" ? <T en="Bills" hi="बिल" /> : <T en={TAB[t].label} hi={TAB[t].labelHi} />}
									{t === "bills" && bills.length > 0 && <span className={`rounded-full px-1.5 text-xs ${tab === t ? "bg-white/20" : "bg-slate-100"}`}>{bills.length}</span>}
								</button>
							))}
						</div>
					)}

					<div role="tabpanel" aria-label={tr(lang, info.label, info.labelHi)}>
						{tab === "home" && (
							<Overview
								summary={summary}
								entries={entries}
								orders={orders}
								myBills={myBills}
								billsToday={billsToday}
								onGo={choose}
								onMakeBill={makeBill}
								onNewOrder={newOrder}
								onOpenBill={openBill}
							/>
						)}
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
						{tab === "billing" && <ShopBillingTab shop={shop} email={email} view={billingView} onView={setBillingView} onGoAccount={() => choose("account")} />}
						{tab === "account" && (
							<div className="grid items-start gap-5 xl:grid-cols-[1.35fr_1fr]">
								<ProfileTab shop={shop} email={email} />
								<PasswordTab email={email} />
							</div>
						)}
					</div>

					{/* Phones and tablets: help sits at the end of the home page (laptops have it in the sidebar) */}
					{tab === "home" && (
						<div className="lg:hidden">
							<HelpCard />
						</div>
					)}
				</div>
			</div>

			<BottomBar tab={tab} onChoose={(t) => (t === "billing" ? makeBill() : choose(t))} pending={pending} />
		</div>
	);
}

/* ------------------------------------------------------------------ */

function Badge({ children, tone = "slate" }: { children: ReactNode; tone?: "slate" | "rose" | "sky" }) {
	const tones = { slate: "bg-slate-100 text-slate-600", rose: "bg-rose-50 text-rose-600", sky: "bg-sky-100 text-[#0A7BBF]" };
	return <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${tones[tone]}`}>{children}</span>;
}

/** Phones and tablets: five sections, with "Make bill" raised in the middle. */
function BottomBar({ tab, onChoose, pending }: { tab: DashboardTab; onChoose: (t: DashboardTab) => void; pending: number }) {
	const lang = useLang();
	const items: { id: DashboardTab; en: string; hi: string; icon: IconName; active: boolean }[] = [
		{ id: "home", en: "Home", hi: "होम", icon: "home", active: tab === "home" },
		{ id: "orders", en: "Orders", hi: "ऑर्डर", icon: "orders", active: tab === "orders" },
		{ id: "billing", en: "Make bill", hi: "बिल बनाएँ", icon: "calculator", active: tab === "billing" },
		{ id: "khata", en: "Khata", hi: "खाता", icon: "khata", active: tab === "khata" || tab === "bills" },
		{ id: "account", en: "Account", hi: "अकाउंट", icon: "user", active: tab === "account" },
	];
	return (
		<nav
			aria-label={tr(lang, "Dashboard sections", "डैशबोर्ड के हिस्से")}
			data-bottom-nav
			className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(15,23,42,0.06)] backdrop-blur lg:hidden"
		>
			<div role="tablist" className="mx-auto grid max-w-lg grid-cols-5 items-end">
				{items.map((t) =>
					t.id === "billing" ? (
						<button
							key={t.id}
							type="button"
							role="tab"
							aria-selected={t.active}
							onClick={() => onChoose(t.id)}
							className={`-mt-6 flex flex-col items-center gap-1 pb-2 text-[11px] font-semibold ${t.active ? "text-[#0A7BBF]" : "text-slate-600"}`}
						>
							<span className="flex h-14 w-14 items-center justify-center rounded-full bg-linear-to-br from-[#0A7BBF] to-[#0E9EC4] text-white shadow-lg shadow-sky-600/30 ring-4 ring-white">
								<Icon name="calculator" className="h-7 w-7" />
							</span>
							<T en={t.en} hi={t.hi} />
						</button>
					) : (
						<button
							key={t.id}
							type="button"
							role="tab"
							aria-selected={t.active}
							onClick={() => onChoose(t.id)}
							className={`relative flex flex-col items-center gap-1 pb-2 pt-2.5 text-[11px] font-semibold transition ${t.active ? "text-[#0A7BBF]" : "text-slate-500"}`}
						>
							{t.active && <span className="absolute top-0 h-0.5 w-8 rounded-full bg-[#0A7BBF]" />}
							<span className="relative">
								<Icon name={t.icon} className="h-6 w-6" />
								{t.id === "orders" && pending > 0 && (
									<span className="absolute -right-2 -top-1 min-w-4 rounded-full bg-rose-500 px-1 text-center text-[10px] leading-4 text-white">{pending}</span>
								)}
							</span>
							<T en={t.en} hi={t.hi} />
						</button>
					),
				)}
			</div>
		</nav>
	);
}

function HelpCard() {
	return (
		<section className="rounded-2xl bg-slate-900 p-4 text-white shadow-sm">
			<p className="font-semibold">
				<T en="Need help?" hi="मदद चाहिए?" />
			</p>
			<p className="mt-0.5 text-sm text-white/70">
				<T en="Questions about an order, bill or payment? Talk to Jai Mata Di." hi="ऑर्डर, बिल या भुगतान के बारे में सवाल? जय माता दी से बात करें।" />
			</p>
			<div className="mt-3 grid grid-cols-2 gap-2">
				<a href={`tel:${PHONE}`} className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-white/10 px-3 text-sm font-semibold text-white ring-1 ring-white/20 hover:bg-white/20">
					<Icon name="phone" className="h-4 w-4" /> <T en="Call" hi="कॉल" />
				</a>
				<a
					href={`https://wa.me/${PHONE.slice(1)}`}
					target="_blank"
					rel="noopener noreferrer"
					className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3 text-sm font-semibold text-white hover:bg-emerald-600"
				>
					<WhatsAppIcon />
					WhatsApp
				</a>
			</div>
			<p className="mt-2 text-center text-xs text-white/60">{PHONE_SHOWN}</p>
		</section>
	);
}

/** Today's date in India, e.g. "Wednesday, 16 December". */
function todayText(locale: "en-IN" | "hi-IN") {
	return new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Kolkata" }).format(new Date());
}

function Welcome({ shop, onMakeBill, onNewOrder }: { shop: Shop; onMakeBill: () => void; onNewOrder: () => void }) {
	const greetName = shop.owner_name?.trim() || shop.name;
	return (
		<section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-[#0A7BBF] via-[#0b8bc4] to-[#0E9EC4] p-5 text-white shadow-xl shadow-sky-700/15 sm:p-7">
			<div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-white/10" />
			<div className="pointer-events-none absolute -bottom-24 right-24 h-48 w-48 rounded-full bg-white/5" />
			<div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between lg:flex-col lg:items-start xl:flex-row xl:items-center">
				<div className="min-w-0">
					<p className="text-sm text-white/80" suppressHydrationWarning>
						<T en={todayText("en-IN")} hi={todayText("hi-IN")} />
					</p>
					<h1 className="mt-1 font-bold tracking-tight" style={{ fontSize: "clamp(1.5rem, 2vw + 0.9rem, 2.125rem)", lineHeight: 1.15, color: "#fff" }}>
						<T en={`Namaste, ${greetName}`} hi={`नमस्ते, ${greetName}`} />
					</h1>
					<p className="mt-1 flex items-center gap-1.5 truncate text-sm text-white/85">
						<Icon name="store" className="h-4 w-4 shrink-0" /> {shop.name}
					</p>
				</div>
				<div className="hidden shrink-0 gap-2 sm:flex">
					<button type="button" onClick={onMakeBill} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-[#0A7BBF] shadow-sm transition hover:bg-sky-50">
						<Icon name="calculator" className="h-4 w-4" /> <T en="Make a bill" hi="बिल बनाएँ" />
					</button>
					<button
						type="button"
						onClick={onNewOrder}
						className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white/10 px-4 text-sm font-semibold text-white ring-1 ring-white/40 transition hover:bg-white/20"
					>
						<Icon name="plus" className="h-4 w-4" /> <T en="New order" hi="नया ऑर्डर" />
					</button>
				</div>
			</div>
		</section>
	);
}

/* ------------------------------------------------------------------ */

function Overview({
	summary,
	entries,
	orders,
	myBills,
	billsToday,
	onGo,
	onMakeBill,
	onNewOrder,
	onOpenBill,
}: {
	summary: Props["summary"];
	entries: LedgerEntry[];
	orders: DashboardOrder[];
	myBills: ShopBill[];
	billsToday: number;
	onGo: (t: DashboardTab) => void;
	onMakeBill: () => void;
	onNewOrder: () => void;
	onOpenBill: (id: string) => void;
}) {
	const lang = useLang();
	const recent = entries.slice(0, 5);
	const recentOrders = orders.slice(0, 4);
	const due = summary.balance > 0.005;
	const advance = summary.balance < -0.005;

	const actions: { key: string; en: string; hi: string; subEn: string; subHi: string; icon: IconName; tone: string; onClick?: () => void; href?: string }[] = [
		{ key: "bill", en: "Make a bill", hi: "बिल बनाएँ", subEn: "For your customer", subHi: "अपने ग्राहक के लिए", icon: "calculator", tone: "bg-sky-100 text-[#0A7BBF]", onClick: onMakeBill },
		{ key: "order", en: "Order stock", hi: "माल मँगाएँ", subEn: "From Jai Mata Di", subHi: "जय माता दी से", icon: "orders", tone: "bg-violet-100 text-violet-700", onClick: onNewOrder },
		{
			key: "khata",
			en: "Khata",
			hi: "खाता",
			subEn: due ? `${formatINR(summary.balance)} due` : "All settled",
			subHi: due ? `${formatINR(summary.balance)} बकाया` : "सब चुका दिया",
			icon: "khata",
			tone: "bg-amber-100 text-amber-700",
			onClick: () => onGo("khata"),
		},
		{ key: "shop", en: "Products", hi: "उत्पाद", subEn: "See prices", subHi: "दाम देखें", icon: "store", tone: "bg-emerald-100 text-emerald-700", href: "/shop" },
	];

	return (
		<div className="space-y-5 sm:space-y-6">
			{/* Quick actions: big and first, so the everyday jobs are one tap away */}
			<section aria-label={tr(lang, "Quick actions", "जल्दी के काम")} className="grid grid-cols-4 gap-1 rounded-3xl bg-white p-3 shadow-sm ring-1 ring-slate-200/80 sm:grid-cols-2 sm:gap-3 sm:bg-transparent sm:p-0 sm:shadow-none sm:ring-0 xl:grid-cols-4">
				{actions.map((a) => {
					const body = (
						<>
							<span className={`flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl ${a.tone} sm:h-12 sm:w-12`}>
								<Icon name={a.icon} className="h-6 w-6" />
							</span>
							<span className="min-w-0 max-w-full">
								<span className="block text-xs font-semibold leading-tight text-slate-800 sm:text-base sm:text-slate-900">
									<T en={a.en} hi={a.hi} />
								</span>
								<span className="hidden truncate text-sm text-slate-500 sm:block">
									<T en={a.subEn} hi={a.subHi} />
								</span>
							</span>
							<Icon name="chevronRight" className="ml-auto hidden h-5 w-5 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-slate-500 sm:block xl:hidden" />
						</>
					);
					const cls =
						"group flex flex-col items-center gap-2 rounded-2xl p-1.5 text-center transition active:scale-[0.98] sm:flex-row sm:gap-4 sm:bg-white sm:p-4 sm:text-left xl:flex-col xl:items-start xl:gap-3 sm:shadow-sm sm:ring-1 sm:ring-slate-200/80 sm:hover:-translate-y-0.5 sm:hover:shadow-md";
					return a.href ? (
						<Link key={a.key} href={a.href} className={cls}>
							{body}
						</Link>
					) : (
						<button key={a.key} type="button" onClick={a.onClick} className={cls}>
							{body}
						</button>
					);
				})}
			</section>

			<div className="grid gap-5 md:grid-cols-2">
				<SalesCard bills={myBills} billsToday={billsToday} onGo={onMakeBill} />

				{/* Khata with Jai Mata Di */}
				<section className="flex flex-col rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-6">
					<div className="flex items-center gap-3">
						<span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
							<Icon name="wallet" className="h-5 w-5" />
						</span>
						<div>
							<h2 className="font-semibold text-slate-900" style={{ fontSize: "1.0625rem", lineHeight: 1.4 }}>
								<T en="Khata with Jai Mata Di" hi="जय माता दी के साथ खाता" />
							</h2>
							<p className="text-xs text-slate-500">
								{due ? <T en="Balance due" hi="बकाया" /> : advance ? <T en="Paid in advance" hi="एडवांस में चुकाया" /> : <T en="All paid up" hi="सब चुका दिया" />}
							</p>
						</div>
					</div>
					<p className={`mt-4 text-3xl font-bold tabular-nums tracking-tight ${due ? "text-rose-600" : "text-emerald-600"}`} data-testid="home-balance">
						{formatINR(Math.abs(summary.balance))}
					</p>
					{summary.billed > 0 && (
						<div className="mt-3">
							<div className="h-2 overflow-hidden rounded-full bg-slate-100">
								<div className="h-full rounded-full bg-emerald-500" style={{ width: `${Math.min(100, Math.round((summary.paid / summary.billed) * 100))}%` }} />
							</div>
							<p className="mt-1.5 text-xs text-slate-500">
								<T
									en={`${Math.min(100, Math.round((summary.paid / summary.billed) * 100))}% of the total paid`}
									hi={`कुल का ${Math.min(100, Math.round((summary.paid / summary.billed) * 100))}% चुका दिया`}
								/>
							</p>
						</div>
					)}
					<dl className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-sm">
						<div>
							<dt className="text-slate-500">
								<T en="Total bought" hi="कुल ख़रीद" />
							</dt>
							<dd className="font-semibold tabular-nums text-slate-900">{formatINR(summary.billed)}</dd>
						</div>
						<div>
							<dt className="text-slate-500">
								<T en="Total paid" hi="कुल भुगतान" />
							</dt>
							<dd className="font-semibold tabular-nums text-slate-900">{formatINR(summary.paid)}</dd>
						</div>
					</dl>
					<div className="mt-auto pt-4">
						<button type="button" onClick={() => onGo("khata")} className="inline-flex min-h-11 w-full items-center justify-center gap-1 rounded-xl bg-slate-100 text-sm font-semibold text-slate-800 hover:bg-slate-200">
							<T en="Open khata" hi="खाता खोलें" /> <Icon name="chevronRight" className="h-4 w-4" />
						</button>
					</div>
				</section>
			</div>

			<div className="grid gap-5 xl:grid-cols-2">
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
								const row = (
									<>
										<span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${owed ? "bg-rose-50 text-rose-600" : "bg-emerald-50 text-emerald-600"}`}>
											<Icon name={owed ? "arrowUp" : "arrowDown"} className="h-4 w-4" />
										</span>
										<span className="min-w-0 flex-1">
											<span className="block truncate text-sm font-semibold text-slate-900">{entryLabel(e)}</span>
											<span className="block text-xs text-slate-500">
												{formatDay(e.at)}
												{e.timed && <> · {formatTime(e.at)}</>}
											</span>
										</span>
										<span className={`text-sm font-bold tabular-nums ${owed ? "text-rose-600" : "text-emerald-600"}`}>
											{owed ? "+" : "−"}
											{formatINR(owed ? e.debit : e.credit)}
										</span>
									</>
								);
								return (
									<li key={`${e.type}-${e.id}`}>
										{e.type === "bill" ? (
											<button type="button" onClick={() => onOpenBill(e.id)} className="-mx-2 flex w-[calc(100%+1rem)] items-center gap-3 rounded-xl px-2 py-3 text-left hover:bg-slate-50">
												{row}
											</button>
										) : (
											<div className="flex items-center gap-3 py-3">{row}</div>
										)}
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
									<span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
										<Icon name="orders" className="h-4 w-4" />
									</span>
									<div className="min-w-0 flex-1">
										<p className="text-sm font-semibold text-slate-900">
											#{o.id.slice(-6).toUpperCase()}{" "}
											<span className="font-normal text-slate-500">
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
		</div>
	);
}

/** The shop's own sales today, from the bills saved on this device. */
function SalesCard({ bills, billsToday, onGo }: { bills: ShopBill[]; billsToday: number; onGo: () => void }) {
	const sales = calculateTodaySales(bills);
	const last = bills[0];
	return (
		<section className="flex flex-col rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-6">
			<div className="flex items-center gap-3">
				<span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-[#0A7BBF]">
					<Icon name="calculator" className="h-5 w-5" />
				</span>
				<div>
					<h2 className="font-semibold text-slate-900" style={{ fontSize: "1.0625rem", lineHeight: 1.4 }}>
						<T en="Your sales today" hi="आज की आपकी बिक्री" />
					</h2>
					<p className="text-xs text-slate-500">
						<T en="From bills made on this device" hi="इस डिवाइस पर बने बिलों से" />
					</p>
				</div>
			</div>
			<p className="mt-4 text-3xl font-bold tabular-nums tracking-tight text-slate-900" data-testid="home-sales-today">
				{formatINR(sales)}
			</p>
			<p className="mt-1 text-sm text-slate-500">
				<T
					en={`${billsToday} ${billsToday === 1 ? "bill" : "bills"} today · ${bills.length} in all`}
					hi={`आज ${billsToday} बिल · कुल ${bills.length}`}
				/>
			</p>
			<div className="mt-4 border-t border-slate-100 pt-4 text-sm">
				{last ? (
					<p className="flex items-center justify-between gap-3">
						<span className="min-w-0">
							<span className="block text-xs text-slate-500">
								<T en="Last bill" hi="पिछला बिल" />
							</span>
							<span className="block truncate font-semibold text-slate-900">
								{last.customer.name} · <span className="font-normal text-slate-500">{formatBillDate(last.createdAt)}</span>
							</span>
						</span>
						<span className="shrink-0 font-semibold tabular-nums text-slate-900">{formatINR(last.grandTotal)}</span>
					</p>
				) : (
					<p className="text-slate-500">
						<T en="Make bills for your customers here: PDF, print or WhatsApp in one tap." hi="अपने ग्राहकों के बिल यहाँ बनाएँ: PDF, प्रिंट या WhatsApp एक टैप में।" />
					</p>
				)}
			</div>
			<div className="mt-auto pt-4">
				<button
					type="button"
					onClick={onGo}
					className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#0A7BBF] to-[#0E9EC4] text-sm font-semibold text-white shadow-md shadow-sky-600/20 transition hover:brightness-105"
				>
					<Icon name="plus" className="h-4 w-4" /> <T en="Make a bill" hi="बिल बनाएँ" />
				</button>
			</div>
		</section>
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
