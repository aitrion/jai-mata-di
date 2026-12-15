"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSignedInRole } from "@/lib/utils/useSignedInRole";
import { T } from "@/components/i18n/T";
import LanguageToggle from "@/components/i18n/LanguageToggle";
import { tr, useLang } from "@/lib/i18n-client";

const NAV = [
	{ href: "/", label: <T en="Home" hi="होम" /> },
	{ href: "/shop", label: <T en="Shop" hi="उत्पाद" /> },
	{ href: "/about", label: <T en="About" hi="हमारे बारे में" /> },
	{ href: "/contact", label: <T en="Contact" hi="संपर्क" /> },
];

export default function Header() {
	const pathname = usePathname();
	const [open, setOpen] = useState(false);
	// Re-read on every render, which includes each page change. Only picks which buttons to show;
	// /admin itself checks the signed session.
	const role = useSignedInRole();
	const lang = useLang();
	const isAdmin = role === "admin";
	// Admin → business dashboard; a customer (shop login) → their own dashboard.
	const dashHref = isAdmin ? "/admin" : "/dashboard";
	const onDashPage = pathname.startsWith(dashHref);

	return (
		<header className="sticky top-0 z-50 border-b border-(--border-light) bg-white/95 backdrop-blur-lg shadow-sm" role="banner">
			<div className="max-w-wrap container-px flex h-16 sm:h-20 items-center justify-between gap-4">
				<Link href="/" className="flex items-center gap-2 sm:gap-3 font-bold text-base sm:text-lg tracking-tight text-(--color-primary) transition-transform hover:scale-105 active:scale-95">
					<Image
						src="/logo.png"
						alt={tr(lang, "Jai Mata Di Enterprises logo", "जय माता दी एंटरप्राइजेज़ लोगो")}
						width={36}
						height={36}
						className="sm:w-10 sm:h-10 rounded-xl ring-2 ring-(--color-primary)/20 shadow-sm shrink-0"
						priority
					/>
					<span className="hidden sm:inline text-(--color-darktext)">
						<T en="Jai Mata Di Enterprises" hi="जय माता दी एंटरप्राइजेज़" />
					</span>
					<span className="sm:hidden text-sm text-(--color-darktext)">
						<T en="JMD Enterprises" hi="जय माता दी" />
					</span>
				</Link>
				<nav className="hidden md:flex items-center gap-4 lg:gap-6" aria-label={tr(lang, "Primary", "मुख्य")}>
					{NAV.map((n) => {
						const active = pathname === n.href;
						return (
							<Link
								key={n.href}
								href={n.href}
								className={`nav-link text-sm font-medium transition-colors ${
									active ? "text-(--color-primary)" : "text-(--color-muted)"
								}`}
								aria-current={active ? "page" : undefined}
							>
								{n.label}
							</Link>
						);
					})}
					<LanguageToggle />
					{role && (
						<Link
							href={dashHref}
							className={`btn text-sm px-4 py-2 flex items-center gap-2 ${onDashPage ? "btn-outline" : "btn-primary"}`}
							aria-current={pathname === dashHref ? "page" : undefined}
						>
							<DashboardIcon />
							<T en="Dashboard" hi="डैशबोर्ड" />
						</Link>
					)}
					{role ? (
						<form action="/api/auth/logout" method="post">
							<button
								type="submit"
								className="btn btn-outline text-sm px-4 py-2 flex items-center gap-2"
								aria-label={tr(lang, "Logout", "लॉग आउट")}
							>
								<LogoutIcon />
								<span className="hidden lg:inline">
									<T en="Logout" hi="लॉग आउट" />
								</span>
							</button>
						</form>
					) : (
						<Link href="/account" className="btn btn-primary text-sm px-4 py-2">
							<T en="Account" hi="अकाउंट" />
						</Link>
					)}
				</nav>
				<div className="md:hidden flex items-center gap-2">
				<LanguageToggle />
				{role && !onDashPage && (
					<Link
						href={dashHref}
						className="btn btn-primary h-10 gap-1.5 px-3 py-0 text-sm"
						aria-label={tr(lang, "Dashboard", "डैशबोर्ड")}
					>
						<DashboardIcon />
						{/* Small phones: icon only, so the language switch and menu still fit. */}
						<span className="hidden min-[400px]:inline">
							<T en="Dashboard" hi="डैशबोर्ड" />
						</span>
					</Link>
				)}
				<button
					className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-(--border-light) bg-white shadow-sm transition-all hover:bg-(--surface-2) active:scale-95"
					aria-label={tr(lang, "Menu", "मेन्यू")}
					aria-expanded={open}
					aria-controls="mobile-menu"
					onClick={() => setOpen((s) => !s)}
				>
					<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-(--color-primary)" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
						{open ? (
							<path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
						) : (
							<path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
						)}
					</svg>
					<span className="sr-only"><T en="Menu" hi="मेन्यू" /></span>
				</button>
				</div>
			</div>
			<AnimatePresence>
				{open && (
					<motion.div 
						id="mobile-menu" 
						className="md:hidden border-t border-(--border-light) bg-white shadow-lg"
						initial={{ opacity: 0, height: 0 }}
						animate={{ opacity: 1, height: "auto" }}
						exit={{ opacity: 0, height: 0 }}
						transition={{ duration: 0.2 }}
					>
						<div className="container-px max-w-wrap flex flex-col py-4 gap-2">
						{NAV.map((n) => {
							const active = pathname === n.href;
							return (
								<Link 
									key={n.href} 
									href={n.href} 
									className={`py-3 px-4 rounded-lg font-medium transition-colors ${
										active ? "text-(--color-primary) bg-(--surface-2)" : "text-(--color-muted) hover:bg-(--surface-2)"
									}`} 
									role="menuitem"
									onClick={() => setOpen(false)}
								>
									{n.label}
								</Link>
							);
						})}
						{role && (
							<Link href={dashHref} className="btn btn-primary mt-2 flex items-center justify-center gap-2" onClick={() => setOpen(false)}>
								<DashboardIcon />
								{isAdmin ? <T en="Business dashboard" hi="बिज़नेस डैशबोर्ड" /> : <T en="My dashboard" hi="मेरा डैशबोर्ड" />}
							</Link>
						)}
						{role ? (
							<form action="/api/auth/logout" method="post" className="my-2">
								<button type="submit" className="btn btn-outline w-full flex items-center justify-center gap-2">
									<LogoutIcon />
									<T en="Logout" hi="लॉग आउट" />
								</button>
							</form>
						) : (
							<Link href="/account" className="btn btn-primary my-2" onClick={() => setOpen(false)}>
								<T en="Account" hi="अकाउंट" />
							</Link>
						)}
						<a href="tel:+918789853926" className="btn btn-outline mb-3">
							<T en="Call +91 87898 53926" hi="कॉल करें +91 87898 53926" />
						</a>
					</div>
					</motion.div>
				)}
			</AnimatePresence>
		</header>
	);
}



function DashboardIcon() {
	return (
		<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
			<path strokeLinecap="round" strokeLinejoin="round" d="M4 5a1 1 0 011-1h4a1 1 0 011 1v5a1 1 0 01-1 1H5a1 1 0 01-1-1V5zm10 0a1 1 0 011-1h4a1 1 0 011 1v2a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 16a1 1 0 011-1h4a1 1 0 011 1v3a1 1 0 01-1 1H5a1 1 0 01-1-1v-3zm10-4a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1h-4a1 1 0 01-1-1v-7z" />
		</svg>
	);
}

function LogoutIcon() {
	return (
		<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
			<path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
		</svg>
	);
}
