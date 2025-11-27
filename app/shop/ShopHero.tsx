"use client";

import { motion } from "framer-motion";
import Link from "next/link";

export default function ShopHero({ search }: { search?: string }) {
	return (
		<section className="hero-gradient border-b border-[--color-border-light] relative overflow-hidden">
			<div className="absolute inset-0 overflow-hidden pointer-events-none">
				<div className="absolute -top-40 -right-40 w-80 h-80 bg-[--color-primary]/5 rounded-full blur-3xl"></div>
				<div className="absolute -bottom-40 -left-40 w-80 h-80 bg-[--color-secondary]/5 rounded-full blur-3xl"></div>
			</div>
			<div className="relative max-w-wrap container-px py-16 sm:py-24">
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.3 }}
					className="text-center max-w-3xl mx-auto"
				>
					<h1 className="heading-underline text-[--text-h1] font-bold tracking-wide text-[--color-darktext] inline-block">
						Our Product Catalog
					</h1>
					<p className="mt-6 text-lg text-[--color-muted] leading-relaxed">
						Browse our extensive collection of genuine medical supplies, pharmaceuticals, and healthcare products. 
						All products are sourced directly from verified manufacturers.
					</p>
					{!search && (
						<div className="mt-8 flex flex-wrap justify-center gap-4">
							<Link href="#products" className="btn btn-primary text-lg px-8 py-4 shadow-glow-hover">
								Browse Products
							</Link>
							<Link href="/contact" className="btn btn-outline text-lg px-8 py-4">
								Request Quote
							</Link>
						</div>
					)}
				</motion.div>
			</div>
		</section>
	);
}

