'use client';

import Hero from "@/components/Hero";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import Stats from "@/components/Stats";
import Testimonials from "@/components/Testimonials";

export default function Home() {
	return (
		<div>
			<Hero />
			{/* Featured banner */}
			<section className="max-w-wrap container-px mt-8 sm:mt-12 md:mt-16">
				<motion.div
					className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[--border-light] sm:border-2 shadow-xl-enhanced"
					initial={{ opacity: 0, y: 30, scale: 0.95 }}
					animate={{ opacity: 1, y: 0, scale: 1 }}
					whileInView={{ opacity: 1, y: 0, scale: 1 }}
					viewport={{ once: true, amount: 0.1 }}
					transition={{ duration: 0.6 }}
					whileHover={{ scale: 1.01 }}
				>
					<div className="absolute inset-0 z-10 bg-gradient-to-r from-[--color-primary]/40 via-[--color-secondary]/30 to-transparent" aria-hidden="true" />
					<Image src="/a.png" alt="Medicines banner" width={1600} height={500} className="h-48 sm:h-64 md:h-72 w-full object-cover transition-transform duration-700 hover:scale-110" priority />
					<div className="absolute inset-0 z-20 flex items-center justify-center p-4 sm:p-6 md:p-8">
						<div className="text-center text-white drop-shadow-2xl max-w-2xl">
							<motion.h3 
								className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-2 sm:mb-3 text-white drop-shadow-lg"
								initial={{ opacity: 0, y: 20 }}
								animate={{ opacity: 1, y: 0 }}
								whileInView={{ opacity: 1, y: 0 }}
								viewport={{ once: true, amount: 0.1 }}
								transition={{ delay: 0.2 }}
							>
								Premium Medical Supplies
							</motion.h3>
							<motion.p 
								className="text-base sm:text-lg md:text-xl lg:text-2xl font-bold"
								style={{ 
									background: 'linear-gradient(to right, #fde047, #4ade80, #22d3ee)',
									WebkitBackgroundClip: 'text',
									WebkitTextFillColor: 'transparent',
									backgroundClip: 'text',
									filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.4))',
									textShadow: '0 2px 8px rgba(0,0,0,0.3)'
								}}
								initial={{ opacity: 0, y: 20 }}
								animate={{ opacity: 1, y: 0 }}
								whileInView={{ opacity: 1, y: 0 }}
								viewport={{ once: true, amount: 0.1 }}
								transition={{ delay: 0.3 }}
							>
								Quality products for healthcare professionals
							</motion.p>
							<motion.div
								className="mt-4 sm:mt-6"
								initial={{ opacity: 0 }}
								animate={{ opacity: 1 }}
								whileInView={{ opacity: 1 }}
								viewport={{ once: true, amount: 0.1 }}
								transition={{ delay: 0.4 }}
							>
								<a href="/shop" className="btn btn-primary text-sm sm:text-base lg:text-lg px-6 sm:px-8 py-3 sm:py-4 shadow-glow-hover">
									Explore Products
								</a>
							</motion.div>
						</div>
					</div>
				</motion.div>
			</section>
			{/* Category Grid */}
			<section className="max-w-wrap container-px mt-12 sm:mt-16 md:mt-20">
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: true, amount: 0.1 }}
					transition={{ duration: 0.5 }}
				>
					<h2 className="heading-underline text-2xl sm:text-3xl md:text-4xl font-bold text-[--color-darktext] mb-6 sm:mb-8 md:mb-10 text-center lg:text-left">Shop by Category</h2>
					<div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
						{[
							{ name: "Medical Devices", icon: "🏥", color: "from-blue-500 to-cyan-500" },
							{ name: "Surgical Items", icon: "⚕️", color: "from-cyan-500 to-teal-500" },
							{ name: "Pharma", icon: "💊", color: "from-teal-500 to-blue-500" },
							{ name: "Consumables", icon: "📦", color: "from-blue-600 to-cyan-600" },
						].map((cat, idx) => (
							<Link key={cat.name} href={`/shop?category=${encodeURIComponent(cat.name)}`}>
								<motion.div
									className="card p-6 sm:p-7 cursor-pointer group h-full flex flex-col hover:border-[--color-primary] transition-all"
									whileHover={{ y: -8, scale: 1.03 }}
									initial={{ opacity: 0, y: 20 }}
									animate={{ opacity: 1, y: 0 }}
									whileInView={{ opacity: 1, y: 0 }}
									viewport={{ once: true, amount: 0.1 }}
									transition={{ duration: 0.4, delay: idx * 0.1 }}
								>
									<div className={`h-16 w-16 sm:h-20 sm:w-20 rounded-2xl bg-gradient-to-br ${cat.color} flex items-center justify-center text-3xl sm:text-4xl mb-4 shadow-lg group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 flex-shrink-0`}>
										{cat.icon}
									</div>
									<h3 className="text-lg sm:text-xl font-bold text-[--color-darktext] group-hover:text-[--color-primary] transition-colors leading-tight mb-2">
										{cat.name}
									</h3>
									<p className="mt-auto text-sm text-[--color-muted] group-hover:text-[--color-primary] transition-colors">Browse products →</p>
								</motion.div>
							</Link>
						))}
					</div>
				</motion.div>
			</section>

			{/* Features Section */}
			<section className="max-w-wrap container-px mt-12 sm:mt-16 md:mt-20">
				<div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
					{[
						{ title: "Free Shipping", desc: "Same-day dispatch on eligible orders", icon: "🚚" },
						{ title: "Competitive Pricing", desc: "Best wholesale prices in the market", icon: "💰" },
						{ title: "Trusted Supplier", desc: "500+ clinics & hospitals trust us", icon: "✅" },
					].map((feature, idx) => (
						<motion.div
							key={feature.title}
							className="card p-6 sm:p-7 group hover:border-[--color-primary] transition-all"
							whileHover={{ y: -6, scale: 1.02 }}
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							whileInView={{ opacity: 1, y: 0 }}
							viewport={{ once: true, amount: 0.1 }}
							transition={{ duration: 0.4, delay: idx * 0.1 }}
						>
							<div className="h-14 w-14 sm:h-16 sm:w-16 rounded-xl bg-gradient-to-br from-[--color-primary] to-[--color-secondary] flex items-center justify-center text-2xl sm:text-3xl mb-4 shadow-md group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
								{feature.icon}
							</div>
							<h3 className="text-lg sm:text-xl font-bold text-[--color-darktext] group-hover:text-[--color-primary] transition-colors mb-2">
								{feature.title}
							</h3>
							<p className="text-sm sm:text-base text-[--color-muted] leading-relaxed">{feature.desc}</p>
						</motion.div>
					))}
				</div>
			</section>
			{/* Stats */}
			<section className="max-w-wrap container-px mt-16 sm:mt-20 md:mt-24">
				<motion.div
					initial={{ opacity: 0, y: 30 }}
					animate={{ opacity: 1, y: 0 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: true, amount: 0.1 }}
					transition={{ duration: 0.6 }}
					className="card p-8 sm:p-10 md:p-12 bg-gradient-to-br from-white to-[--surface-2] border-2 border-[--color-primary]/20 shadow-xl-enhanced"
				>
					<div className="grid gap-8 sm:gap-10 sm:grid-cols-3">
						{[
							{ value: "500+", label: "Trusted Partners", hint: "Clinics & Hospitals" },
							{ value: "Same‑Day", label: "Dispatch", hint: "On eligible orders" },
							{ value: "100%", label: "Genuine Products", hint: "Authentic assurance" },
						].map((stat, idx) => (
							<motion.div
								key={stat.label}
								initial={{ opacity: 0, scale: 0.9 }}
								animate={{ opacity: 1, scale: 1 }}
								whileInView={{ opacity: 1, scale: 1 }}
								viewport={{ once: true, amount: 0.1 }}
								transition={{ duration: 0.4, delay: idx * 0.1 }}
								className="text-center"
							>
								<div className="text-4xl sm:text-5xl md:text-6xl font-bold mb-2 sm:mb-3 bg-gradient-to-r from-[--color-primary] to-[--color-secondary] bg-clip-text text-transparent">{stat.value}</div>
								<div className="text-lg sm:text-xl font-semibold mb-1 sm:mb-2 text-[--color-darktext]">{stat.label}</div>
								<div className="text-sm sm:text-base text-[--color-muted]">{stat.hint}</div>
							</motion.div>
						))}
					</div>
				</motion.div>
			</section>
			{/* Why Choose Us Section */}
			<section className="max-w-wrap container-px mt-16 sm:mt-20 md:mt-24">
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: true, amount: 0.1 }}
					transition={{ duration: 0.6 }}
					className="text-center mb-10 sm:mb-12 md:mb-16"
				>
					<h2 className="heading-underline text-3xl sm:text-4xl md:text-5xl font-bold text-[--color-darktext] inline-block">
						Why Choose Us
					</h2>
					<p className="mt-4 sm:mt-6 text-base sm:text-lg md:text-xl text-[--color-muted] max-w-2xl mx-auto leading-relaxed">
						We are committed to providing the best wholesale medical supplies with unmatched service quality
					</p>
				</motion.div>
				<div className="grid gap-6 sm:gap-8 sm:grid-cols-2 lg:grid-cols-4">
					{[
						{ icon: "🔒", title: "Authentic Products", desc: "100% genuine medicines from verified manufacturers", color: "from-blue-500 to-cyan-500" },
						{ icon: "⚡", title: "Fast Delivery", desc: "Same-day dispatch on eligible orders across Katihar", color: "from-cyan-500 to-teal-500" },
						{ icon: "💰", title: "Best Prices", desc: "Competitive wholesale pricing for all medical shops", color: "from-teal-500 to-blue-500" },
						{ icon: "🤝", title: "Trusted Partner", desc: "Serving 20+ medical shops with reliable service", color: "from-blue-600 to-cyan-600" },
					].map((item, idx) => (
						<motion.div
							key={item.title}
							className="card p-6 sm:p-7 group text-center hover:border-[--color-primary] transition-all"
							whileHover={{ y: -10, scale: 1.03 }}
							initial={{ opacity: 0, y: 30 }}
							animate={{ opacity: 1, y: 0 }}
							whileInView={{ opacity: 1, y: 0 }}
							viewport={{ once: true, amount: 0.1 }}
							transition={{ duration: 0.5, delay: idx * 0.1 }}
						>
							<div className={`h-20 w-20 sm:h-24 sm:w-24 mx-auto rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center text-4xl sm:text-5xl mb-4 sm:mb-5 shadow-lg group-hover:scale-110 group-hover:rotate-6 transition-all duration-300`}>
								{item.icon}
							</div>
							<h3 className="text-lg sm:text-xl font-bold text-[--color-darktext] mb-2 sm:mb-3 group-hover:text-[--color-primary] transition-colors">
								{item.title}
							</h3>
							<p className="text-sm sm:text-base text-[--color-muted] leading-relaxed">{item.desc}</p>
						</motion.div>
					))}
				</div>
			</section>

			{/* Image trio section */}
			<section className="max-w-wrap container-px mt-16 sm:mt-20 md:mt-24">
				<div className="grid gap-6 sm:grid-cols-3">
				<motion.div
					className="card overflow-hidden group"
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: true, amount: 0.1 }}
					transition={{ duration: 0.5 }}
					whileHover={{ scale: 1.05 }}
				>
					<div className="relative h-64 overflow-hidden">
						<Image src="/b.png" alt="Pharmaceuticals" width={800} height={600} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-125" loading="lazy" />
						<div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
						<div className="absolute bottom-4 left-4 right-4 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
							<h3 className="font-bold text-lg mb-1">Pharmaceuticals</h3>
							<p className="text-sm">Wide range of medicines</p>
						</div>
					</div>
				</motion.div>
				<motion.div
					className="card overflow-hidden group"
					initial={{ opacity: 0, y: 20 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: true, amount: 0.3 }}
					transition={{ duration: 0.55, delay: 0.1 }}
					whileHover={{ scale: 1.05 }}
				>
					<div className="relative h-64 overflow-hidden">
						<Image src="/c.png" alt="Assorted medicines" width={800} height={600} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-125" loading="lazy" />
						<div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
						<div className="absolute bottom-4 left-4 right-4 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
							<h3 className="font-bold text-lg mb-1">Medical Supplies</h3>
							<p className="text-sm">Quality assured products</p>
						</div>
					</div>
				</motion.div>
				<motion.div
					className="card overflow-hidden group"
					initial={{ opacity: 0, y: 20 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: true, amount: 0.3 }}
					transition={{ duration: 0.6, delay: 0.2 }}
					whileHover={{ scale: 1.05 }}
				>
					<div className="relative h-64 overflow-hidden">
						<Image src="/a.png" alt="Medical supplies" width={800} height={600} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-125" loading="lazy" />
						<div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
						<div className="absolute bottom-4 left-4 right-4 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
							<h3 className="font-bold text-lg mb-1">Healthcare Solutions</h3>
							<p className="text-sm">Comprehensive medical range</p>
						</div>
					</div>
				</motion.div>
				</div>
			</section>
			{/* Testimonials */}
			<section className="max-w-wrap container-px mt-12">
				<Testimonials />
			</section>
			{/* Services Section */}
			<section className="bg-gradient-to-br from-[--surface-2] to-white mt-16 sm:mt-20 md:mt-24 py-12 sm:py-16 md:py-20">
				<div className="max-w-wrap container-px">
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true, amount: 0.1 }}
						transition={{ duration: 0.6 }}
						className="text-center mb-10 sm:mb-12 md:mb-16"
					>
						<h2 className="heading-underline text-3xl sm:text-4xl md:text-5xl font-bold text-[--color-darktext] inline-block">
							Our Services
						</h2>
						<p className="mt-4 sm:mt-6 text-base sm:text-lg md:text-xl text-[--color-muted] max-w-2xl mx-auto leading-relaxed">
							Comprehensive wholesale medical supply solutions tailored for your business needs
						</p>
					</motion.div>
					<div className="grid gap-6 sm:gap-8 sm:grid-cols-2 lg:grid-cols-3">
						{[
							{ icon: "📦", title: "Bulk Orders", desc: "Special pricing for large quantity orders with flexible payment terms", gradient: "from-blue-500 to-cyan-500" },
							{ icon: "🚚", title: "Express Delivery", desc: "Priority handling for urgent orders with same-day dispatch option", gradient: "from-cyan-500 to-teal-500" },
							{ icon: "📋", title: "Custom Orders", desc: "Place special orders for specific products not in regular inventory", gradient: "from-teal-500 to-blue-500" },
							{ icon: "💳", title: "Flexible Payment", desc: "Multiple payment options including credit terms for regular customers", gradient: "from-blue-600 to-cyan-600" },
							{ icon: "📊", title: "Inventory Management", desc: "Regular stock updates and availability notifications for your convenience", gradient: "from-cyan-600 to-teal-600" },
							{ icon: "🎯", title: "Product Consultation", desc: "Expert advice on product selection and medical supply recommendations", gradient: "from-teal-600 to-blue-600" },
						].map((service, idx) => (
							<motion.div
								key={service.title}
								className="card p-6 sm:p-7 group hover:border-[--color-primary] transition-all"
								whileHover={{ y: -8, scale: 1.02 }}
								initial={{ opacity: 0, y: 30 }}
								animate={{ opacity: 1, y: 0 }}
								whileInView={{ opacity: 1, y: 0 }}
								viewport={{ once: true, amount: 0.1 }}
								transition={{ duration: 0.5, delay: idx * 0.1 }}
							>
								<div className={`h-16 w-16 sm:h-20 sm:w-20 rounded-xl bg-gradient-to-br ${service.gradient} flex items-center justify-center text-3xl sm:text-4xl mb-4 sm:mb-5 shadow-lg group-hover:scale-110 group-hover:rotate-6 transition-all duration-300`}>
									{service.icon}
								</div>
								<h3 className="text-xl sm:text-2xl font-bold text-[--color-darktext] mb-2 sm:mb-3 group-hover:text-[--color-primary] transition-colors">
									{service.title}
								</h3>
								<p className="text-sm sm:text-base text-[--color-muted] leading-relaxed">{service.desc}</p>
							</motion.div>
						))}
					</div>
				</div>
			</section>

			{/* Contact snippet with map */}
			<section className="max-w-wrap container-px mt-16 sm:mt-20 md:mt-24">
				<div className="grid gap-6 sm:gap-8 lg:grid-cols-2">
				<motion.div
					className="card p-6 sm:p-8 md:p-10 hover:border-[--color-primary] transition-all"
					initial={{ opacity: 0, x: -30 }}
					animate={{ opacity: 1, x: 0 }}
					whileInView={{ opacity: 1, x: 0 }}
					viewport={{ once: true, amount: 0.1 }}
					transition={{ duration: 0.6 }}
				>
					<div className="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
						<div className="h-12 w-12 sm:h-14 sm:w-14 rounded-xl bg-gradient-to-br from-[--color-primary] to-[--color-secondary] flex items-center justify-center text-2xl sm:text-3xl shadow-lg">
							📞
						</div>
						<h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[--color-darktext]">Get in touch</h2>
					</div>
					<p className="mt-4 sm:mt-6 text-base sm:text-lg text-[--color-muted] leading-relaxed">
						Jai Mata Di Enterprises — Katihar, Bihar (854104). Call{" "}
						<a
							className="font-semibold text-[--color-primary] hover:text-[--color-secondary] transition-colors underline underline-offset-2"
							href="tel:+918789853926"
						>
							+91 87898 53926
						</a>{" "}
						or drop us a message. We're here to help with all your medical supply needs.
					</p>
					<div className="mt-6 sm:mt-8 flex flex-wrap gap-3 sm:gap-4">
						<a className="btn btn-primary shadow-glow-hover text-sm sm:text-base" href="/contact">Contact Form</a>
						<a className="btn btn-outline text-sm sm:text-base" href="tel:+918789853926">Call Now</a>
						<a className="btn btn-ghost text-sm sm:text-base" href="https://wa.me/918789853926" target="_blank" rel="noreferrer">
							WhatsApp
						</a>
					</div>
					<div className="mt-6 sm:mt-8 pt-6 sm:pt-8 border-t border-[--border-light]">
						<div className="grid grid-cols-2 gap-4 sm:gap-6 text-sm sm:text-base">
							<div>
								<div className="text-[--color-muted] font-medium mb-1 sm:mb-2">Business Hours</div>
								<div className="font-semibold text-[--color-darktext]">Mon - Sat: 9AM - 7PM</div>
							</div>
							<div>
								<div className="text-[--color-muted] font-medium mb-1 sm:mb-2">Response Time</div>
								<div className="font-semibold text-[--color-darktext]">Within 2 hours</div>
							</div>
						</div>
					</div>
				</motion.div>
				<motion.div
					className="card overflow-hidden hover:border-[--color-primary] transition-all"
					initial={{ opacity: 0, x: 30 }}
					animate={{ opacity: 1, x: 0 }}
					whileInView={{ opacity: 1, x: 0 }}
					viewport={{ once: true, amount: 0.1 }}
					transition={{ duration: 0.6 }}
				>
					<iframe
						title="Map: Jai Mata Di Enterprises, Katihar, Bihar"
						className="h-full min-h-[300px] sm:min-h-[400px] md:min-h-[500px] w-full"
						loading="lazy"
						referrerPolicy="no-referrer-when-downgrade"
						src="https://www.google.com/maps?q=25.4985782,87.4046037&hl=en&z=14&output=embed"
						allowFullScreen
					/>
				</motion.div>
				</div>
			</section>
		</div>
	);
}
