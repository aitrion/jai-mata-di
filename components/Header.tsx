"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getCookie } from "@/lib/utils/cookies";

const NAV = [
	{ href: "/", label: "Home" },
	{ href: "/shop", label: "Shop" },
	{ href: "/about", label: "About" },
	{ href: "/contact", label: "Contact" },
];

export default function Header() {
	const pathname = usePathname();
	const [open, setOpen] = useState(false);
	const [isAdmin, setIsAdmin] = useState(false);

	useEffect(() => {
		// "jmd_ui" is a display-only hint set at login (the real session cookie is HttpOnly).
		setIsAdmin(getCookie("jmd_ui") === "admin");
	}, [pathname]);

	return (
		<header className="sticky top-0 z-50 border-b border-[--border-light] bg-white/95 backdrop-blur-lg shadow-sm" role="banner">
			<div className="max-w-wrap container-px flex h-16 sm:h-20 items-center justify-between gap-4">
				<Link href="/" className="flex items-center gap-2 sm:gap-3 font-bold text-base sm:text-lg tracking-tight text-[--color-primary] transition-transform hover:scale-105 active:scale-95">
					<Image
						src="/logo.png"
						alt="Jai Mata Di Enterprises logo"
						width={36}
						height={36}
						className="sm:w-10 sm:h-10 rounded-xl ring-2 ring-[--color-primary]/20 shadow-sm flex-shrink-0"
						priority
					/>
					<span className="hidden sm:inline text-[--color-darktext]">Jai Mata Di Enterprises</span>
					<span className="sm:hidden text-sm text-[--color-darktext]">JMD Enterprises</span>
				</Link>
				<nav className="hidden md:flex items-center gap-4 lg:gap-6" aria-label="Primary">
					{NAV.map((n) => {
						const active = pathname === n.href;
						return (
							<Link
								key={n.href}
								href={n.href}
								className={`nav-link text-sm font-medium transition-colors ${
									active ? "text-[--color-primary]" : "text-[--color-muted]"
								}`}
								aria-current={active ? "page" : undefined}
							>
								{n.label}
							</Link>
						);
					})}
					{isAdmin ? (
						<form action="/api/auth/logout" method="post">
							<button
								type="submit"
								className="btn btn-outline text-sm px-4 py-2 flex items-center gap-2"
							>
								<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
									<path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
								</svg>
								<span className="hidden lg:inline">Logout</span>
							</button>
						</form>
					) : (
						<Link href="/account" className="btn btn-primary text-sm px-4 py-2">
							Account
						</Link>
					)}
				</nav>
				<button
					className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[--border-light] bg-white shadow-sm transition-all hover:bg-[--surface-2] active:scale-95"
					aria-label="Toggle Menu"
					aria-expanded={open}
					aria-controls="mobile-menu"
					onClick={() => setOpen((s) => !s)}
				>
					<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-[--color-primary]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
						{open ? (
							<path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
						) : (
							<path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
						)}
					</svg>
					<span className="sr-only">Menu</span>
				</button>
			</div>
			<AnimatePresence>
				{open && (
					<motion.div 
						id="mobile-menu" 
						className="md:hidden border-t border-[--border-light] bg-white shadow-lg"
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
										active ? "text-[--color-primary] bg-[--surface-2]" : "text-[--color-muted] hover:bg-[--surface-2]"
									}`} 
									role="menuitem"
									onClick={() => setOpen(false)}
								>
									{n.label}
								</Link>
							);
						})}
						{isAdmin ? (
							<form action="/api/auth/logout" method="post" className="my-2">
								<button
									type="submit"
									className="btn btn-outline w-full flex items-center justify-center gap-2"
								>
									<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
										<path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
									</svg>
									Logout
								</button>
							</form>
						) : (
							<Link href="/account" className="btn btn-primary my-2">
								Account
							</Link>
						)}
						<a href="tel:+918789853926" className="btn btn-outline mb-3">
							Call +91 87898 53926
						</a>
					</div>
					</motion.div>
				)}
			</AnimatePresence>
		</header>
	);
}


