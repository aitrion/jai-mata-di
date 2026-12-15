"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { T } from "@/components/i18n/T";

export default function ShopHero({ search }: { search?: string }) {
	return (
		<section className="hero-gradient border-b border-(--color-border-light) relative overflow-hidden">
			<div className="absolute inset-0 overflow-hidden pointer-events-none">
				<div className="absolute -top-40 -right-40 w-80 h-80 bg-(--color-primary)/5 rounded-full blur-3xl"></div>
				<div className="absolute -bottom-40 -left-40 w-80 h-80 bg-(--color-secondary)/5 rounded-full blur-3xl"></div>
			</div>
			<div className="relative max-w-wrap container-px py-16 sm:py-24">
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.3 }}
					className="text-center max-w-3xl mx-auto"
				>
					<h1 className="heading-underline text-(length:--text-h1) font-bold tracking-wide text-(--color-darktext) inline-block">
						<T en="Our Product Catalog" hi="हमारा उत्पाद कैटलॉग" />
					</h1>
					<p className="mt-6 text-lg text-black leading-relaxed">
						<T
							en={
								<>
									Browse our extensive collection of genuine medical supplies, pharmaceuticals, and healthcare products. 
									All products are sourced directly from verified manufacturers.
								</>
							}
							hi="असली मेडिकल सामान, दवाइयाँ और हेल्थकेयर उत्पादों की हमारी बड़ी रेंज देखें। सभी उत्पाद सीधे भरोसेमंद कंपनियों से आते हैं।"
						/>
					</p>
					{!search && (
						<div className="mt-8 flex flex-wrap justify-center gap-4">
							<Link href="#products" className="btn btn-primary text-lg px-8 py-4 shadow-glow-hover">
								<T en="Browse Products" hi="उत्पाद देखें" />
							</Link>
							<Link href="/contact" className="btn btn-outline text-lg px-8 py-4">
								<T en="Request Quote" hi="रेट पूछें" />
							</Link>
						</div>
					)}
				</motion.div>
			</div>
		</section>
	);
}

