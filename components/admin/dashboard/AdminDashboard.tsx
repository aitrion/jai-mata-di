import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { LOW_STOCK_LIMIT, type DashboardData, type OrderStatus } from "@/lib/db/dashboard";
import SalesChart from "./SalesChart";
import { formatDay, formatRupees, initials, plural } from "./format";

type Props = {
	data: DashboardData;
	greeting: string;
	dateLabel: string;
	/** Buttons shown in the hero (new bill, refresh, logout). */
	actions: ReactNode;
};

/* -------------------------------------------------------------------------- */
/* Layout                                                                     */
/* -------------------------------------------------------------------------- */

export default function AdminDashboard({ data, greeting, dateLabel, actions }: Props) {
	const { sales, stock, orders } = data;
	const year = data.today.slice(0, 4);
	const yesterday = data.daily.at(-2)?.amount ?? 0;
	const allSales = sales.allTime.bills + sales.allTime.orders;
	const needStock = stock.outCount + stock.lowCount;

	return (
		<div className="space-y-4 sm:space-y-6">
			{/* Hero */}
			<section className="dash-rise relative overflow-hidden rounded-3xl bg-linear-to-br from-primary via-[#0b8bc8] to-secondary p-5 text-white shadow-[0_18px_40px_-18px_rgba(10,123,191,0.65)] sm:p-7 lg:p-8">
				<div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" aria-hidden />
				<div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-cyan-200/20 blur-3xl" aria-hidden />
				<div
					className="pointer-events-none absolute inset-0 opacity-[0.12]"
					style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.9) 1px, transparent 1px)", backgroundSize: "18px 18px", maskImage: "linear-gradient(to left, black, transparent 70%)" }}
					aria-hidden
				/>

				<div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
					<div className="min-w-0">
						<p className="text-sm font-medium text-white/85">{greeting} 👋</p>
						<h1 className="mt-1 font-bold tracking-tight" style={{ color: "white", fontSize: "clamp(1.75rem, 2.5vw + 1rem, 2.5rem)", lineHeight: 1.1 }}>
							Business dashboard
						</h1>
						<p className="mt-1.5 text-sm text-white/80 sm:text-base">{dateLabel}</p>
						<div className="mt-5 flex flex-wrap items-center gap-2">{actions}</div>
					</div>

					<div className="w-full rounded-2xl bg-white/13 p-4 ring-1 ring-white/25 backdrop-blur-sm sm:p-5 md:w-68 md:shrink-0 lg:w-[20rem]">
						<div className="flex items-center justify-between gap-3">
							<p className="text-xs font-semibold uppercase tracking-wider text-white/80">Today&apos;s sales</p>
							<span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/20">
								<Icon.Rupee />
							</span>
						</div>
						<p className="mt-2 text-3xl font-bold tabular-nums tracking-tight sm:text-4xl">{formatRupees(sales.today.amount)}</p>
						<div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-white/85 sm:text-sm">
							<span>{periodText(sales.today)}</span>
							<Change now={sales.today.amount} before={yesterday} label="vs yesterday" onDark />
						</div>
					</div>
				</div>
			</section>

			{/* Headline numbers */}
			<section aria-label="Sales summary" className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
				<Kpi delay={60} tone="sky" label="This month" value={formatRupees(sales.month.amount)} icon={<Icon.Calendar />} sub={<Change now={sales.month.amount} before={sales.lastMonthToDate.amount} label="vs last month" fallback={periodText(sales.month)} />} />
				<Kpi delay={110} tone="violet" label="Last 7 days" value={formatRupees(sales.week.amount)} icon={<Icon.Chart />} sub={periodText(sales.week)} />
				<Kpi delay={160} tone="emerald" label="All-time sales" value={formatRupees(sales.allTime.amount)} icon={<Icon.Wallet />} sub={periodText(sales.allTime)} />
				<Kpi delay={210} tone="amber" label="Average bill" value={formatRupees(allSales ? sales.allTime.amount / allSales : 0)} icon={<Icon.Receipt />} sub={`across ${plural(allSales, "sale")}`} />
			</section>

			{/* Chart + shortcuts */}
			<div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-3">
				<Card className="lg:col-span-2" delay={250}>
					<SalesChart daily={data.daily} today={data.today} />
				</Card>
				<Card delay={300}>
					<CardTitle title="Quick actions" hint="Jump straight to work" />
					<div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3 lg:grid-cols-2">
						<Shortcut primary href="/admin/bills" title="New bill" meta="Create & share" icon={<Icon.Plus />} />
						<Shortcut tone="indigo" href="/admin/bills/list" title="All bills" meta={plural(sales.allTime.bills, "bill")} icon={<Icon.Receipt />} />
						<Shortcut tone="sky" href="/admin/products" title="Products" meta={plural(stock.products, "product")} icon={<Icon.Box />} />
						<Shortcut tone="emerald" href="/admin/inventory" title="Inventory" meta={needStock > 0 ? `${needStock} need stock` : "All stocked"} warn={needStock > 0} icon={<Icon.Clipboard />} />
						<Shortcut tone="violet" href="/admin/shops" title="Customers" meta={plural(data.shops, "shop")} icon={<Icon.Store />} />
						<Shortcut tone="orange" href="/admin/orders" title="Orders" meta={orders.pending > 0 ? `${orders.pending} pending` : plural(orders.total, "order")} warn={orders.pending > 0} icon={<Icon.Bag />} />
					</div>
				</Card>
			</div>

			{/* Recent bills + stock */}
			<div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-3">
				<Card className="lg:col-span-2" flush delay={340}>
					<div className="px-4 pt-4 sm:px-6 sm:pt-6">
						<CardTitle title="Recent bills" hint="Tap a bill to open it" link={{ href: "/admin/bills/list", label: "View all" }} />
					</div>
					{data.recentBills.length === 0 ? (
						<Empty text="No bills yet. Your bills will show up here." action={{ href: "/admin/bills", label: "Create the first bill" }} />
					) : (
						<ul className="mt-3 divide-y divide-slate-100">
							{data.recentBills.map((b) => (
								<li key={b.id}>
									<Link
										href={`/admin/bills/list?search=${encodeURIComponent(b.billNumber)}`}
										className="group flex items-center gap-3 px-4 py-3 transition hover:bg-slate-50 sm:px-6"
									>
										<Avatar name={b.customerName} />
										<div className="min-w-0 flex-1">
											<p className="flex items-center gap-2 text-sm font-semibold text-slate-900">
												<span className="truncate">{b.customerName || "Walk-in customer"}</span>
												{b.billDate === data.today && <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">Today</span>}
											</p>
											<p className="truncate text-xs text-slate-500">
												<span className="font-mono">{b.billNumber}</span>
												<span className="hidden sm:inline"> · {formatDay(b.billDate, year)}</span> · {plural(b.items, "item")}
											</p>
										</div>
										<div className="shrink-0 text-right">
											<p className="text-sm font-semibold tabular-nums text-slate-900">{formatRupees(b.total, true)}</p>
											<p className="text-[11px] text-slate-400 sm:hidden">{formatDay(b.billDate, year)}</p>
										</div>
										<span className="hidden text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-primary sm:block" aria-hidden>
											<Icon.Chevron />
										</span>
									</Link>
								</li>
							))}
						</ul>
					)}
				</Card>

				<Card delay={390}>
					<CardTitle title="Stock health" link={{ href: "/admin/inventory", label: "Inventory" }} />
					<StockHealth stock={stock} />
				</Card>
			</div>

			{/* Leaders + orders */}
			<div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
				<Card delay={430}>
					<CardTitle title="Best-selling products" hint="All time, by value" />
					{data.topProducts.length === 0 ? (
						<Empty compact text="Sales will show your best sellers here." />
					) : (
						<RankList
							rows={data.topProducts.map((p) => ({
								key: p.name,
								title: p.name,
								meta: `${p.qty.toLocaleString("en-IN")} sold`,
								amount: p.amount,
							}))}
						/>
					)}
				</Card>

				<Card delay={470}>
					<CardTitle title="Top customers" hint="All time, from bills" />
					{data.topCustomers.length === 0 ? (
						<Empty compact text="Your biggest customers will show up here." />
					) : (
						<RankList
							rows={data.topCustomers.map((c) => ({
								key: c.phone || c.name,
								title: c.name || c.phone,
								meta: plural(c.bills, "bill"),
								amount: c.amount,
								avatar: true,
							}))}
						/>
					)}
				</Card>

				<Card className="md:col-span-2 lg:col-span-1" delay={510}>
					<CardTitle title="Online orders" hint="Placed by shops on the website" link={{ href: "/admin/orders", label: "Manage" }} />
					<div className="mt-4 grid grid-cols-4 gap-2">
						{(["pending", "confirmed", "shipped", "delivered"] as const).map((s) => (
							<div key={s} className={`rounded-xl px-1.5 py-3 text-center ring-1 ring-inset ${orders[s] ? STATUS[s].tile : "bg-slate-50 text-slate-400 ring-slate-100"}`}>
								<p className="text-xl font-bold tabular-nums leading-none">{orders[s]}</p>
								<p className="mt-1.5 truncate text-[11px] font-medium">{STATUS[s].label}</p>
							</div>
						))}
					</div>
					{data.recentOrders.length === 0 ? (
						<Empty compact icon={<Icon.Bag />} text="No online orders yet. New orders will appear here." />
					) : (
						<ul className="mt-3 divide-y divide-slate-100">
							{data.recentOrders.map((o) => (
								<li key={o.id} className="flex items-center gap-3 py-2.5">
									<div className="min-w-0 flex-1">
										<p className="truncate text-sm font-semibold text-slate-900">{o.shopName}</p>
										<p className="text-xs text-slate-500">
											{formatDay(o.date, year)} · {plural(o.items, "item")}
										</p>
									</div>
									<span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${STATUS[o.status]?.badge ?? "bg-slate-100 text-slate-600"}`}>
										{STATUS[o.status]?.label ?? o.status}
									</span>
									<span className="w-20 shrink-0 text-right text-sm font-semibold tabular-nums text-slate-900">{formatRupees(o.total)}</span>
								</li>
							))}
						</ul>
					)}
				</Card>
			</div>
		</div>
	);
}

/* -------------------------------------------------------------------------- */
/* Pieces                                                                     */
/* -------------------------------------------------------------------------- */

type Tone = "sky" | "violet" | "emerald" | "amber" | "indigo" | "orange";

const TONE: Record<Tone, { chip: string; blob: string }> = {
	sky: { chip: "bg-sky-100 text-sky-600", blob: "bg-sky-50" },
	violet: { chip: "bg-violet-100 text-violet-600", blob: "bg-violet-50" },
	emerald: { chip: "bg-emerald-100 text-emerald-600", blob: "bg-emerald-50" },
	amber: { chip: "bg-amber-100 text-amber-600", blob: "bg-amber-50" },
	indigo: { chip: "bg-indigo-100 text-indigo-600", blob: "bg-indigo-50" },
	orange: { chip: "bg-orange-100 text-orange-600", blob: "bg-orange-50" },
};

const STATUS: Record<OrderStatus, { label: string; tile: string; badge: string }> = {
	pending: { label: "Pending", tile: "bg-amber-50 text-amber-700 ring-amber-100", badge: "bg-amber-50 text-amber-700" },
	confirmed: { label: "Confirmed", tile: "bg-sky-50 text-sky-700 ring-sky-100", badge: "bg-sky-50 text-sky-700" },
	shipped: { label: "Shipped", tile: "bg-violet-50 text-violet-700 ring-violet-100", badge: "bg-violet-50 text-violet-700" },
	delivered: { label: "Delivered", tile: "bg-emerald-50 text-emerald-700 ring-emerald-100", badge: "bg-emerald-50 text-emerald-700" },
	cancelled: { label: "Cancelled", tile: "bg-slate-100 text-slate-500 ring-slate-200", badge: "bg-slate-100 text-slate-500" },
};

const rise = (delay = 0): CSSProperties => ({ animationDelay: `${delay}ms` });

function periodText(p: { bills: number; orders: number }) {
	if (!p.bills && !p.orders) return "No sales yet";
	return [p.bills && plural(p.bills, "bill"), p.orders && plural(p.orders, "order")].filter(Boolean).join(" · ");
}

/** "▲ 12% vs last month" chip; falls back to plain text when there's nothing to compare with. */
function Change({ now, before, label, fallback, onDark = false }: { now: number; before: number; label: string; fallback?: string; onDark?: boolean }) {
	if (before <= 0) return fallback ? <>{fallback}</> : null;
	const pct = Math.round(((now - before) / before) * 100);
	const up = pct >= 0;
	const tone = onDark ? "bg-white/20 text-white" : up ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700";
	return (
		<span className="inline-flex items-center gap-1.5">
			<span className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${tone}`}>
				{up ? "▲" : "▼"} {Math.abs(pct)}%
			</span>
			<span className={onDark ? "text-white/75" : ""}>{label}</span>
		</span>
	);
}

function Card({ children, className = "", flush = false, delay = 0 }: { children: ReactNode; className?: string; flush?: boolean; delay?: number }) {
	return (
		<section
			style={rise(delay)}
			className={`dash-rise rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.08)] ${flush ? "overflow-hidden pb-2" : "p-4 sm:p-6"} ${className}`}
		>
			{children}
		</section>
	);
}

function CardTitle({ title, hint, link }: { title: string; hint?: string; link?: { href: string; label: string } }) {
	return (
		<div className="flex items-start justify-between gap-3">
			<div className="min-w-0">
				<h2 className="text-slate-900" style={{ fontSize: "1rem", lineHeight: 1.4 }}>
					{title}
				</h2>
				{hint && <p className="text-xs text-slate-500">{hint}</p>}
			</div>
			{link && (
				<Link href={link.href} className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-sm font-semibold text-primary transition hover:bg-primary/10">
					{link.label}
					<Icon.Chevron />
				</Link>
			)}
		</div>
	);
}

function Kpi({ label, value, sub, icon, tone, delay }: { label: string; value: string; sub: ReactNode; icon: ReactNode; tone: Tone; delay: number }) {
	const t = TONE[tone];
	return (
		<div
			style={rise(delay)}
			className="dash-rise group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.08)] transition hover:-translate-y-0.5 hover:shadow-md sm:p-5"
		>
			<div className={`pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full ${t.blob} transition group-hover:scale-110`} aria-hidden />
			<div className="relative flex items-start justify-between gap-2">
				<p className="text-xs font-medium text-slate-500 sm:text-sm">{label}</p>
				<span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${t.chip}`}>{icon}</span>
			</div>
			<p className="relative mt-1 truncate text-xl font-bold tabular-nums tracking-tight text-slate-900 sm:mt-2 sm:text-[1.75rem]">{value}</p>
			<div className="relative mt-1.5 text-[11px] text-slate-500 sm:text-xs">{sub}</div>
		</div>
	);
}

function Shortcut({ href, title, meta, icon, tone = "sky", primary = false, warn = false }: { href: string; title: string; meta: string; icon: ReactNode; tone?: Tone; primary?: boolean; warn?: boolean }) {
	return (
		<Link
			href={href}
			className={`group relative flex flex-col gap-2.5 overflow-hidden rounded-xl p-3 transition hover:-translate-y-0.5 sm:p-3.5 ${
				primary
					? "bg-linear-to-br from-primary to-secondary text-white shadow-[0_8px_20px_-8px_rgba(10,123,191,0.7)] hover:shadow-[0_12px_24px_-8px_rgba(10,123,191,0.8)]"
					: "border border-slate-200 bg-white hover:border-slate-300 hover:shadow-md"
			}`}
		>
			<span className={`flex h-9 w-9 items-center justify-center rounded-xl transition group-hover:scale-105 ${primary ? "bg-white/20" : TONE[tone].chip}`}>{icon}</span>
			<span className="min-w-0">
				<span className={`block truncate text-[13px] font-semibold sm:text-sm ${primary ? "" : "text-slate-900"}`}>{title}</span>
				<span className={`block truncate text-[11px] sm:text-xs ${primary ? "text-white/85" : warn ? "font-semibold text-amber-600" : "text-slate-500"}`}>{meta}</span>
			</span>
		</Link>
	);
}

function StockHealth({ stock }: { stock: DashboardData["stock"] }) {
	const healthy = Math.max(stock.products - stock.lowCount - stock.outCount, 0);
	const pct = (n: number) => (stock.products ? (n / stock.products) * 100 : 0);
	const a = pct(healthy);
	const b = a + pct(stock.lowCount);
	const ring = stock.products ? `conic-gradient(#10b981 0 ${a}%, #f59e0b ${a}% ${b}%, #ef4444 ${b}% 100%)` : "conic-gradient(#e2e8f0 0 100%)";
	const items = [...stock.out, ...stock.low].slice(0, 5);

	return (
		<div className="mt-4 sm:grid sm:grid-cols-2 sm:gap-x-8 lg:block">
			<div className="flex items-center gap-5">
				<div className="relative h-28 w-28 shrink-0 rounded-full" style={{ background: ring }} role="img" aria-label={`${healthy} in stock, ${stock.lowCount} low, ${stock.outCount} out of stock`}>
					<div className="absolute inset-[11px] flex flex-col items-center justify-center rounded-full bg-white shadow-inner">
						<span className="text-2xl font-bold tabular-nums leading-none text-slate-900">{stock.products}</span>
						<span className="mt-1 text-[10px] font-medium uppercase tracking-wide text-slate-400">products</span>
					</div>
				</div>
				<ul className="min-w-0 flex-1 space-y-2 text-sm">
					<Legend color="bg-emerald-500" label="In stock" value={healthy} />
					<Legend color="bg-amber-500" label={`Low (< ${LOW_STOCK_LIMIT})`} value={stock.lowCount} />
					<Legend color="bg-red-500" label="Out of stock" value={stock.outCount} />
				</ul>
			</div>

			<div>
			<div className="mt-5 flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-3 sm:mt-0 lg:mt-5">
				<div>
					<p className="text-[11px] font-medium text-slate-500">Stock value (wholesale)</p>
					<p className="text-lg font-bold tabular-nums text-slate-900">{formatRupees(stock.value)}</p>
				</div>
				<span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
					<Icon.Wallet />
				</span>
			</div>

			{items.length === 0 ? (
				<p className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-sm font-medium text-emerald-700">
					<Icon.Check /> Everything is well stocked
				</p>
			) : (
				<ul className="mt-3 space-y-1">
					<li className="px-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">Needs restocking</li>
					{items.map((p) => (
						<li key={p.id} className="flex items-center justify-between gap-3 rounded-lg px-1 py-1.5 text-sm">
							<span className="min-w-0 truncate text-slate-700">
								{p.name}
								{p.packSize && <span className="text-slate-400"> · {p.packSize}</span>}
							</span>
							<span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${p.stock <= 0 ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"}`}>
								{p.stock <= 0 ? "Out" : `${p.stock} left`}
							</span>
						</li>
					))}
				</ul>
			)}
			</div>
		</div>
	);
}

function Legend({ color, label, value }: { color: string; label: string; value: number }) {
	return (
		<li className="flex items-center justify-between gap-2">
			<span className="flex min-w-0 items-center gap-2 text-slate-600">
				<span className={`h-2.5 w-2.5 shrink-0 rounded-full ${color}`} />
				<span className="truncate">{label}</span>
			</span>
			<span className="font-semibold tabular-nums text-slate-900">{value}</span>
		</li>
	);
}

function RankList({ rows }: { rows: { key: string; title: string; meta: string; amount: number; avatar?: boolean }[] }) {
	const max = Math.max(...rows.map((r) => r.amount), 1);
	const medal = ["bg-amber-100 text-amber-700", "bg-slate-200 text-slate-700", "bg-orange-100 text-orange-700"];
	return (
		<ol className="mt-4 space-y-4">
			{rows.map((r, i) => (
				<li key={r.key} className="flex items-center gap-3">
					{r.avatar ? (
						<Avatar name={r.title} small />
					) : (
						<span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${medal[i] ?? "bg-slate-100 text-slate-500"}`}>{i + 1}</span>
					)}
					<div className="min-w-0 flex-1">
						<div className="flex items-baseline justify-between gap-2">
							<p className="truncate text-sm font-medium text-slate-900">{r.title}</p>
							<p className="shrink-0 text-sm font-semibold tabular-nums text-slate-900">{formatRupees(r.amount)}</p>
						</div>
						<div className="mt-1.5 flex items-center gap-2">
							<div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
								<div className="h-full rounded-full bg-linear-to-r from-primary to-secondary" style={{ width: `${Math.max((r.amount / max) * 100, 3)}%` }} />
							</div>
							<p className="shrink-0 text-[11px] text-slate-500">{r.meta}</p>
						</div>
					</div>
				</li>
			))}
		</ol>
	);
}

const AVATAR_TONES = ["bg-sky-100 text-sky-700", "bg-violet-100 text-violet-700", "bg-emerald-100 text-emerald-700", "bg-amber-100 text-amber-700", "bg-rose-100 text-rose-700", "bg-indigo-100 text-indigo-700"];

function Avatar({ name, small = false }: { name: string; small?: boolean }) {
	const hash = [...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
	return (
		<span
			className={`flex shrink-0 items-center justify-center rounded-full font-semibold ${AVATAR_TONES[hash % AVATAR_TONES.length]} ${small ? "h-8 w-8 text-[11px]" : "h-10 w-10 text-xs"}`}
			aria-hidden
		>
			{initials(name)}
		</span>
	);
}

function Empty({ text, action, icon, compact = false }: { text: string; action?: { href: string; label: string }; icon?: ReactNode; compact?: boolean }) {
	return (
		<div className={`flex flex-col items-center text-center ${compact ? "mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-5" : "px-6 py-10"}`}>
			{icon && <span className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-400 shadow-sm">{icon}</span>}
			<p className="max-w-88 text-sm text-slate-500">{text}</p>
			{action && (
				<Link href={action.href} className="mt-3 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-dark">
					{action.label}
				</Link>
			)}
		</div>
	);
}

/* -------------------------------------------------------------------------- */
/* Icons                                                                      */
/* -------------------------------------------------------------------------- */

const svg = (d: string, size = "h-[18px] w-[18px]") =>
	function SvgIcon() {
		return (
			<svg className={size} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} aria-hidden>
				<path strokeLinecap="round" strokeLinejoin="round" d={d} />
			</svg>
		);
	};

const Icon = {
	Rupee: svg("M7 5h10M7 9h10M13 19L7 13h2.5a4 4 0 000-8"),
	Calendar: svg("M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"),
	Chart: svg("M4 19V5m0 14h16M8 15v-3m4 3V9m4 6v-5"),
	Wallet: svg("M3 7a2 2 0 012-2h13a1 1 0 011 1v3M3 7v10a2 2 0 002 2h14a1 1 0 001-1v-3M3 7h16a1 1 0 011 1v3m0 0h-4a2 2 0 000 4h4m0-4v4"),
	Plus: svg("M12 5v14M5 12h14"),
	Receipt: svg("M9 7h6m-6 4h6m-6 4h4M6 3h12v18l-3-2-3 2-3-2-3 2V3z"),
	Box: svg("M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"),
	Clipboard: svg("M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"),
	Store: svg("M3 9l1.5-5h15L21 9M3 9h18M3 9a3 3 0 006 0 3 3 0 006 0 3 3 0 006 0M5 12v8h14v-8M10 20v-5h4v5"),
	Bag: svg("M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"),
	Check: svg("M5 13l4 4L19 7"),
	Chevron: svg("M9 5l7 7-7 7", "h-4 w-4"),
};
