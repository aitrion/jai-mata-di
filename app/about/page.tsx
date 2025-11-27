"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import Link from "next/link";

export default function AboutPage() {
	const container = {
		hidden: { opacity: 0 },
		show: {
			opacity: 1,
			transition: { staggerChildren: 0.1, delayChildren: 0.2 },
		},
	};

	const item = {
		hidden: { opacity: 0, y: 20 },
		show: { opacity: 1, y: 0 },
	};

	return (
		<div className="relative">
			{/* Hero banner */}
			<section className="relative overflow-hidden hero-gradient border-b border-[--color-border-light]">
				{/* Decorative background elements */}
				<div className="absolute inset-0 overflow-hidden pointer-events-none">
					<div className="absolute -top-40 -right-40 w-80 h-80 bg-[--color-primary]/5 rounded-full blur-3xl"></div>
					<div className="absolute -bottom-40 -left-40 w-80 h-80 bg-[--color-secondary]/5 rounded-full blur-3xl"></div>
				</div>

				<div className="relative max-w-wrap container-px py-16 sm:py-24">
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.3 }}
						className="flex flex-col sm:flex-row items-start gap-8"
					>
						<div className="flex flex-col gap-4">
							<motion.div
								whileHover={{ scale: 1.05, rotate: 5 }}
								transition={{ type: "spring", stiffness: 300 }}
							>
								<Image
									src="/logo.png"
									alt="Jai Mata Di Enterprises logo"
									width={100}
									height={100}
									className="rounded-2xl ring-4 ring-[--color-primary]/20 shadow-xl"
									priority
								/>
							</motion.div>
							<motion.div
								whileHover={{ scale: 1.05 }}
								transition={{ type: "spring", stiffness: 300 }}
								className="text-center"
							>
								<Image
									src="/rani.png"
									alt="Rani Kumari - Proprietor"
									width={120}
									height={120}
									className="rounded-2xl ring-4 ring-[--color-primary]/20 shadow-xl mx-auto object-cover"
									priority
								/>
								<p className="mt-2 text-sm font-semibold text-[--color-darktext]">Mrs. Rani Kumari</p>
								<p className="text-xs text-[--color-muted]">Proprietor</p>
							</motion.div>
						</div>
						<div className="flex-1">
							<h1 className="heading-underline text-[--text-h1] font-bold tracking-tight text-[--color-darktext]">
								About Jai Mata Di Enterprises
							</h1>
							<p className="mt-6 max-w-3xl text-lg leading-relaxed text-[--color-muted]">
								Jai Mata Di Enterprises is a trusted wholesale medical supplier serving the Katihar region with genuine pharmaceutical products. 
								Founded and led by <strong className="text-[--color-primary]">Mrs. Rani Kumari</strong>, we have built a reputation for authenticity, 
								competitive pricing, and reliable service.
							</p>
							<p className="mt-4 max-w-3xl text-lg leading-relaxed text-[--color-muted]">
								We purchase medicines directly from pharmaceutical manufacturers and supply them to local medical shops, ensuring 
								<strong className="text-[--color-darktext]"> 20+ medical shops</strong> receive authentic products with prompt deliveries. 
								Our commitment to quality and customer satisfaction has made us a preferred partner in the healthcare supply chain.
							</p>
						</div>
					</motion.div>

					{/* Enhanced Stats strip */}
					<motion.div
						variants={container}
						initial="hidden"
						animate="show"
						whileInView="show"
						viewport={{ once: true, amount: 0.1 }}
						className="mt-12 grid gap-6 sm:grid-cols-3"
					>
						{[
							{ icon: "🏥", label: "Medical Shops", value: "20+", desc: "Served", gradient: "from-blue-500 to-cyan-500" },
							{ icon: "⚡", label: "Turnaround", value: "Same-Day", desc: "Dispatch", gradient: "from-cyan-500 to-teal-500" },
							{ icon: "✅", label: "Assurance", value: "100%", desc: "Genuine Products", gradient: "from-teal-500 to-blue-500" },
						].map((stat, idx) => (
							<motion.div
								key={stat.label}
								variants={item}
								whileHover={{ y: -8, scale: 1.02 }}
								className="card p-6 group"
							>
								<div className={`h-16 w-16 rounded-2xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center text-3xl mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
									{stat.icon}
								</div>
								<div className="text-sm font-semibold text-[--color-primary] mb-1">{stat.label}</div>
								<div className="text-2xl font-bold text-[--color-darktext]">{stat.value}</div>
								<div className="text-sm text-[--color-muted] mt-1">{stat.desc}</div>
							</motion.div>
						))}
					</motion.div>
				</div>
			</section>

			{/* How we work */}
			<section className="max-w-wrap container-px py-16">
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.3 }}
				>
					<h2 className="heading-underline text-[--text-h2] font-bold text-[--color-darktext] text-center mb-12">
						How We Work
					</h2>
					<div className="grid gap-8 sm:grid-cols-3">
						{[
							{
								number: "01",
								title: "Procurement",
								description: "We source medicines directly from certified pharmaceutical manufacturers, ensuring authenticity and competitive pricing.",
								icon: "📦",
								color: "from-blue-500 to-cyan-500",
							},
							{
								number: "02",
								title: "Quality Check",
								description: "Every batch is verified for authenticity, expiry dates, and proper storage. We maintain cold-chain protocols where required.",
								icon: "🔍",
								color: "from-cyan-500 to-teal-500",
							},
							{
								number: "03",
								title: "Distribution",
								description: "Timely delivery to local medical shops with flexible minimum order quantities and same-day dispatch on eligible orders.",
								icon: "🚚",
								color: "from-teal-500 to-blue-500",
							},
						].map((step, idx) => (
							<motion.div
								key={step.number}
								initial={{ opacity: 0, y: 20 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ duration: 0.4, delay: idx * 0.05 }}
								whileHover={{ y: -8, scale: 1.02 }}
								className="card p-8 relative overflow-hidden group"
							>
								<div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${step.color} opacity-10 rounded-full blur-2xl`}></div>
								<div className="relative">
									<div className="flex items-center gap-4 mb-4">
										<div className={`h-14 w-14 rounded-xl bg-gradient-to-br ${step.color} flex items-center justify-center text-2xl shadow-lg`}>
											{step.icon}
										</div>
										<div>
											<div className="text-xs font-bold text-[--color-primary] mb-1">STEP {step.number}</div>
											<h3 className="text-xl font-bold text-[--color-darktext]">{step.title}</h3>
										</div>
									</div>
									<p className="text-[--color-muted] leading-relaxed">{step.description}</p>
								</div>
							</motion.div>
						))}
					</div>
				</motion.div>
			</section>

			{/* Values Section */}
			<section className="bg-gradient-to-br from-[--surface-2] to-white py-16">
				<div className="max-w-wrap container-px">
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.3 }}
						className="text-center mb-12"
					>
						<h2 className="heading-underline text-[--text-h2] font-bold text-[--color-darktext] inline-block">
							Our Core Values
						</h2>
						<p className="mt-4 text-lg text-[--color-muted] max-w-2xl mx-auto">
							The principles that guide everything we do
						</p>
					</motion.div>
					<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
						{[
							{ icon: "💎", title: "Authenticity", desc: "100% genuine products from verified manufacturers" },
							{ icon: "🤝", title: "Trust", desc: "Building lasting relationships with our partners" },
							{ icon: "⚡", title: "Efficiency", desc: "Fast processing and same-day dispatch" },
							{ icon: "💰", title: "Value", desc: "Competitive pricing without compromising quality" },
						].map((value, idx) => (
							<motion.div
								key={value.title}
								initial={{ opacity: 0, scale: 0.9 }}
								animate={{ opacity: 1, scale: 1 }}
								whileInView={{ opacity: 1, scale: 1 }}
								viewport={{ once: true, amount: 0.1 }}
								transition={{ duration: 0.4, delay: idx * 0.1 }}
								whileHover={{ y: -6 }}
								className="card p-6 text-center"
							>
								<div className="text-4xl mb-3">{value.icon}</div>
								<h3 className="font-bold text-lg text-[--color-darktext] mb-2">{value.title}</h3>
								<p className="text-sm text-[--color-muted]">{value.desc}</p>
							</motion.div>
						))}
					</div>
				</div>
			</section>

			{/* Timeline/Journey */}
			<section className="max-w-wrap container-px py-16">
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: true, amount: 0.1 }}
					transition={{ duration: 0.6 }}
					className="text-center mb-12"
				>
					<h2 className="heading-underline text-[--text-h2] font-bold text-[--color-darktext] inline-block">
						Our Journey
					</h2>
				</motion.div>
				<div className="relative">
					{/* Timeline line */}
					<div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-[--color-primary] to-[--color-secondary] hidden sm:block"></div>
					<div className="space-y-8">
						{[
							{
								year: "Foundation",
								title: "The Beginning",
								description: "Started operations with a clear vision: to provide genuine medicines and timely supply to medical shops in the Katihar region.",
								icon: "🌱",
							},
							{
								year: "Growth",
								title: "Expanding Network",
								description: "Expanded our network to serve 20+ medical shops, building trust through authentic products and reliable service.",
								icon: "📈",
							},
							{
								year: "Today",
								title: "Continuous Improvement",
								description: "Continuing to enhance our services with better pricing, fresh inventory, and improved delivery reliability for our partners.",
								icon: "🚀",
							},
						].map((milestone, idx) => (
							<motion.div
								key={milestone.year}
								initial={{ opacity: 0, x: -30 }}
								animate={{ opacity: 1, x: 0 }}
								whileInView={{ opacity: 1, x: 0 }}
								viewport={{ once: true, amount: 0.1 }}
								transition={{ duration: 0.5, delay: idx * 0.2 }}
								className="relative flex gap-6 items-start"
							>
								<div className="flex-shrink-0">
									<div className="h-16 w-16 rounded-full bg-gradient-to-br from-[--color-primary] to-[--color-secondary] flex items-center justify-center text-2xl shadow-lg relative z-10">
										{milestone.icon}
									</div>
								</div>
								<div className="flex-1 card p-6">
									<div className="text-sm font-bold text-[--color-primary] mb-2">{milestone.year}</div>
									<h3 className="text-xl font-bold text-[--color-darktext] mb-3">{milestone.title}</h3>
									<p className="text-[--color-muted] leading-relaxed">{milestone.description}</p>
								</div>
							</motion.div>
						))}
					</div>
				</div>
			</section>

			{/* Contact CTA */}
			<section className="bg-white py-16 border-t-2 border-black">
				<div className="max-w-wrap container-px">
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true, amount: 0.1 }}
						transition={{ duration: 0.6 }}
						className="text-center"
					>
						<h2 className="text-3xl font-bold mb-4 text-black">Ready to Partner With Us?</h2>
						<p className="text-lg mb-8 max-w-2xl mx-auto text-black">
							Join 20+ medical shops already benefiting from our authentic products and reliable service.
						</p>
						<div className="flex flex-wrap justify-center gap-4">
							<Link href="/contact" className="btn border-2 border-black text-black bg-white hover:bg-gray-100 px-8 py-4 text-lg font-semibold">
								Get in Touch
							</Link>
							<a href="tel:+918789853926" className="btn border-2 border-black text-black bg-white hover:bg-gray-100 px-8 py-4 text-lg font-semibold">
								Call +91 87898 53926
							</a>
						</div>
						<div className="mt-8 pt-8 border-t-2 border-black">
							<p className="text-sm text-black">
								<strong>GST:</strong> 10GZAPK5843L1ZB | <strong>Location:</strong> Katihar, Bihar (854104)
							</p>
						</div>
					</motion.div>
				</div>
			</section>
		</div>
	);
}


