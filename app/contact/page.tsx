"use client";

import ContactForm from "@/components/ContactForm";
import { motion } from "framer-motion";
import Image from "next/image";

export default function ContactPage() {
	return (
		<div>
			{/* Top banner */}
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
					>
						<h1 className="heading-underline text-[--text-h1] font-bold tracking-wide text-[--color-darktext]">Contact Us</h1>
						<p className="mt-4 max-w-2xl text-lg text-[--color-muted] leading-relaxed">
							We'd love to hear from you. Send us a message for partnerships, wholesale pricing, and delivery schedules. 
							Our team is ready to assist you with all your medical supply needs.
						</p>
					</motion.div>
				</div>
			</section>

			<section className="max-w-wrap container-px py-16">
				<div className="grid gap-8 lg:grid-cols-2 lg:items-start">
					{/* Left Column - Contact form */}
					<motion.div
						initial={{ opacity: 0, x: -30 }}
						animate={{ opacity: 1, x: 0 }}
						transition={{ duration: 0.4 }}
						className="h-full flex flex-col space-y-6"
					>
						<ContactForm />
						
						{/* Business Hours and Response Time Cards */}
						<motion.div
							className="flex flex-col sm:flex-row gap-6"
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ duration: 0.4, delay: 0.1 }}
						>
							<div className="card p-6 sm:p-8 group hover-lift flex-1">
								<div className="flex items-center gap-4">
									<div className="h-14 w-14 rounded-xl bg-gradient-to-br from-[--color-primary] to-[--color-secondary] flex items-center justify-center text-2xl shadow-lg flex-shrink-0">
										⏰
									</div>
									<div>
										<div className="text-sm font-semibold text-[--color-muted] mb-1">Business Hours</div>
										<div className="text-lg font-bold text-[--color-darktext]">Mon - Sat: 9AM - 7PM</div>
									</div>
								</div>
							</div>
							<div className="card p-6 sm:p-8 group hover-lift flex-1">
								<div className="flex items-center gap-4">
									<div className="h-14 w-14 rounded-xl bg-gradient-to-br from-[--color-primary] to-[--color-secondary] flex items-center justify-center text-2xl shadow-lg flex-shrink-0">
										⚡
									</div>
									<div>
										<div className="text-sm font-semibold text-[--color-muted] mb-1">Response Time</div>
										<div className="text-lg font-bold text-[--color-darktext]">Within 2 hours</div>
									</div>
								</div>
							</div>
						</motion.div>
					</motion.div>

					{/* Right Column - Company info, map, and quick contact */}
					<div className="flex flex-col space-y-6 h-full">
						{/* Company Info Card */}
						<motion.div
							className="card p-6 sm:p-8 flex-1"
							initial={{ opacity: 0, y: 30 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ duration: 0.4, delay: 0.1 }}
						>
							<div className="flex items-center gap-3 mb-6">
								<div className="h-12 w-12 rounded-xl bg-gradient-to-br from-[--color-primary] to-[--color-secondary] flex items-center justify-center text-2xl shadow-lg">
									🏢
								</div>
								<h2 className="text-2xl font-bold text-[--color-darktext]">Company Info</h2>
							</div>
							<div className="space-y-4">
								<div className="text-center mb-6">
									<Image
										src="/rani.png"
										alt="Rani Kumari - Proprietor"
										width={100}
										height={100}
										className="rounded-2xl ring-4 ring-black/20 shadow-lg object-cover mx-auto mb-4"
									/>
									<div className="font-bold text-lg text-black">Jai Mata Di Enterprises</div>
									<div className="text-sm text-black mt-1">Proprietor: <strong className="text-black">Rani Kumari</strong></div>
								</div>
								<div className="flex items-start gap-3">
									<div className="h-10 w-10 rounded-lg bg-gradient-to-br from-[--color-primary]/10 to-[--color-secondary]/10 flex items-center justify-center flex-shrink-0">
										<span className="text-lg">📋</span>
									</div>
									<div>
										<div className="text-sm text-[--color-muted]">GST Number</div>
										<div className="font-semibold text-[--color-darktext]">10GZAPK5843L1ZB</div>
									</div>
								</div>
								<div className="flex items-start gap-3">
									<div className="h-10 w-10 rounded-lg bg-gradient-to-br from-[--color-primary]/10 to-[--color-secondary]/10 flex items-center justify-center flex-shrink-0">
										<span className="text-lg">📍</span>
									</div>
									<div>
										<div className="text-sm text-[--color-muted]">Location</div>
										<div className="font-semibold text-[--color-darktext]">Katihar, Bihar (854104)</div>
									</div>
								</div>
								<div className="flex items-start gap-3">
									<div className="h-10 w-10 rounded-lg bg-gradient-to-br from-[--color-primary]/10 to-[--color-secondary]/10 flex items-center justify-center flex-shrink-0">
										<span className="text-lg">📞</span>
									</div>
									<div>
										<div className="text-sm text-[--color-muted]">Phone</div>
										<a href="tel:+918789853926" className="font-semibold text-black hover:text-[--color-primary] transition-colors">
											+91 87898 53926
										</a>
									</div>
								</div>
							</div>
							<div className="mt-6 pt-6 border-t-2 border-black">
								<div className="flex flex-wrap gap-3">
									<a href="tel:+918789853926" className="btn btn-primary flex-1 min-w-[120px] justify-center">
										Call Now
									</a>
									<a href="https://wa.me/918789853926" target="_blank" rel="noreferrer" className="btn btn-outline flex-1 min-w-[120px] justify-center">
										WhatsApp
									</a>
								</div>
							</div>
						</motion.div>
						
						{/* Map Card */}
						<motion.div
							className="card overflow-hidden"
							initial={{ opacity: 0, y: 30 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ duration: 0.4, delay: 0.2 }}
						>
							<iframe
								title="Map: Jai Mata Di Enterprises, Katihar, Bihar"
								className="h-80 w-full"
								loading="lazy"
								referrerPolicy="no-referrer-when-downgrade"
								src="https://www.google.com/maps?q=25.4985782,87.4046037&hl=en&z=14&output=embed"
								allowFullScreen
							/>
						</motion.div>
					</div>
				</div>
			</section>
		</div>
	);
}


