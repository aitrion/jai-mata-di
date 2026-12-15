"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { T } from "@/components/i18n/T";

export default function Footer() {
	const currentYear = new Date().getFullYear();
	
	return (
		<footer className="mt-12 sm:mt-16 md:mt-20 border-t border-(--border-light) bg-linear-to-b from-white via-(--surface-2) to-(--surface-2) py-8 sm:py-12 text-sm relative overflow-hidden">
			{/* Decorative background */}
			<div className="absolute inset-0 overflow-hidden pointer-events-none">
				<div className="absolute bottom-0 left-0 w-64 sm:w-96 h-64 sm:h-96 bg-(--color-primary)/3 rounded-full blur-3xl"></div>
				<div className="absolute bottom-0 right-0 w-64 sm:w-96 h-64 sm:h-96 bg-(--color-secondary)/3 rounded-full blur-3xl"></div>
			</div>
			
			<div className="relative max-w-wrap container-px">
				<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 lg:gap-6">
					{/* Column 1 - Company Info */}
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true }}
						transition={{ duration: 0.5 }}
						className="flex flex-col"
					>
					<div className="font-bold text-base sm:text-lg text-(--color-darktext) mb-3 sm:mb-4 border-b border-(--border-light) sm:border-b-2 sm:border-(--border-dark) pb-2"><T en="Jai Mata Di Enterprises" hi="जय माता दी एंटरप्राइजेज़" /></div>
					<div className="space-y-2 text-(--color-darktext)">
						<p className="text-xs sm:text-sm leading-relaxed">
							<strong className="text-(--color-darktext) font-semibold"><T en="Proprietor:" hi="प्रोप्राइटर:" /></strong> <T en="Rani Kumari" hi="रानी कुमारी" />
						</p>
						<p className="text-xs sm:text-sm">
							<strong className="text-(--color-darktext) font-semibold">GST:</strong> 10GZAPK5843L1ZB
						</p>
						<p className="text-xs sm:text-sm">
							<strong className="text-(--color-darktext) font-semibold"><T en="Location:" hi="पता:" /></strong> <T en="Katihar, Bihar (854104)" hi="कटिहार, बिहार (854104)" />
						</p>
					</div>
					<div className="mt-4 space-y-2">
						<a
							href="tel:+918789853926"
							className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 border border-(--border-light) sm:border-2 sm:border-(--border-dark) text-(--color-darktext) bg-white rounded-lg text-xs sm:text-sm font-semibold hover:bg-(--color-primary) hover:text-white transition-all shadow-sm hover:shadow-md w-full sm:w-auto justify-center"
						>
							<svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
							</svg>
							<span className="font-semibold">+91 87898 53926</span>
						</a>
						<a
							href="https://wa.me/918789853926"
							target="_blank"
							rel="noopener noreferrer"
							className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 border border-(--border-light) sm:border-2 sm:border-(--border-dark) text-(--color-darktext) bg-white rounded-lg text-xs sm:text-sm font-semibold hover:bg-(--color-primary) hover:text-white transition-all shadow-sm hover:shadow-md w-full justify-center"
						>
								<svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
									<path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
								</svg>
								<span className="font-bold"><T en="WhatsApp:" hi="व्हाट्सऐप:" /> +91 87898 53926</span>
							</a>
						</div>
					</motion.div>
					
					{/* Column 2 - Quick Links */}
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true }}
						transition={{ duration: 0.5, delay: 0.1 }}
						className="flex flex-col"
					>
					<div className="font-bold text-base sm:text-lg text-(--color-darktext) mb-3 sm:mb-4 border-b border-(--border-light) sm:border-b-2 sm:border-(--border-dark) pb-2"><T en="Quick Links" hi="ज़रूरी लिंक" /></div>
					<ul className="space-y-2 sm:space-y-3">
						<li>
							<Link href="/about" className="text-(--color-darktext) hover:text-(--color-primary) transition-colors inline-flex items-center gap-2 group font-medium text-xs sm:text-sm">
								<span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-(--color-primary) opacity-0 group-hover:opacity-100 transition-opacity"></span>
								<span className="group-hover:underline"><T en="About Us" hi="हमारे बारे में" /></span>
							</Link>
						</li>
							<li>
								<Link href="/shop" className="text-(--color-darktext) hover:text-(--color-primary) transition-colors inline-flex items-center gap-2 group font-medium text-xs sm:text-sm">
									<span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-(--color-primary) opacity-0 group-hover:opacity-100 transition-opacity"></span>
									<span className="group-hover:underline"><T en="Shop" hi="उत्पाद" /></span>
								</Link>
							</li>
							<li>
								<Link href="/contact" className="text-(--color-darktext) hover:text-(--color-primary) transition-colors inline-flex items-center gap-2 group font-medium text-xs sm:text-sm">
									<span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-(--color-primary) opacity-0 group-hover:opacity-100 transition-opacity"></span>
									<span className="group-hover:underline"><T en="Contact" hi="संपर्क" /></span>
								</Link>
							</li>
							<li>
								<Link href="/account" className="text-(--color-darktext) hover:text-(--color-primary) transition-colors inline-flex items-center gap-2 group font-medium text-xs sm:text-sm">
									<span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-(--color-primary) opacity-0 group-hover:opacity-100 transition-opacity"></span>
									<span className="group-hover:underline"><T en="Account" hi="अकाउंट" /></span>
								</Link>
							</li>
						</ul>
					</motion.div>
					
					{/* Column 3 - Legal */}
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true }}
						transition={{ duration: 0.5, delay: 0.2 }}
						className="flex flex-col"
					>
					<div className="font-bold text-base sm:text-lg text-(--color-darktext) mb-3 sm:mb-4 border-b border-(--border-light) sm:border-b-2 sm:border-(--border-dark) pb-2"><T en="Legal" hi="क़ानूनी जानकारी" /></div>
					<ul className="space-y-2 sm:space-y-3">
						<li>
							<Link href="/terms" className="text-(--color-darktext) hover:text-(--color-primary) transition-colors inline-flex items-center gap-2 group font-medium text-xs sm:text-sm">
								<span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-(--color-primary) opacity-0 group-hover:opacity-100 transition-opacity"></span>
								<span className="group-hover:underline"><T en="Terms & Conditions" hi="नियम और शर्तें" /></span>
							</Link>
						</li>
						<li>
							<Link href="/privacy" className="text-(--color-darktext) hover:text-(--color-primary) transition-colors inline-flex items-center gap-2 group font-medium text-xs sm:text-sm">
								<span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-(--color-primary) opacity-0 group-hover:opacity-100 transition-opacity"></span>
								<span className="group-hover:underline"><T en="Privacy Policy" hi="प्राइवेसी पॉलिसी" /></span>
							</Link>
						</li>
						<li>
							<Link href="/faq" className="text-(--color-darktext) hover:text-(--color-primary) transition-colors inline-flex items-center gap-2 group font-medium text-xs sm:text-sm">
								<span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-(--color-primary) opacity-0 group-hover:opacity-100 transition-opacity"></span>
								<span className="group-hover:underline"><T en="FAQ" hi="सवाल-जवाब" /></span>
							</Link>
						</li>
					</ul>
					</motion.div>
					
					{/* Column 4 - Certifications */}
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true }}
						transition={{ duration: 0.5, delay: 0.3 }}
						className="flex flex-col"
					>
					<div className="font-bold text-base sm:text-lg text-(--color-darktext) mb-3 sm:mb-4 border-b border-(--border-light) sm:border-b-2 sm:border-(--border-dark) pb-2"><T en="Certifications" hi="प्रमाणपत्र" /></div>
					<div className="space-y-2">
						<div className="flex items-center gap-2 p-2 sm:p-2.5 rounded-lg border border-(--border-light) sm:border-2 sm:border-(--border-dark) hover:bg-(--surface-2) hover:shadow-sm transition-all bg-white">
							<div className="h-7 w-7 sm:h-8 sm:w-8 rounded-lg bg-linear-to-br from-blue-600 to-cyan-500 flex items-center justify-center shadow-sm shrink-0">
								<svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
									<path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
								</svg>
							</div>
							<span className="font-semibold text-xs sm:text-sm text-(--color-darktext)"><T en="ISO Certified" hi="ISO प्रमाणित" /></span>
						</div>
						<div className="flex items-center gap-2 p-2 sm:p-2.5 rounded-lg border border-(--border-light) sm:border-2 sm:border-(--border-dark) hover:bg-(--surface-2) hover:shadow-sm transition-all bg-white">
							<div className="h-7 w-7 sm:h-8 sm:w-8 rounded-lg bg-linear-to-br from-green-600 to-emerald-500 flex items-center justify-center shadow-sm shrink-0">
								<svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
									<path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
								</svg>
							</div>
							<span className="font-semibold text-xs sm:text-sm text-(--color-darktext)"><T en="GST Registered" hi="GST रजिस्टर्ड" /></span>
						</div>
						<div className="flex items-center gap-2 p-2 sm:p-2.5 rounded-lg border border-(--border-light) sm:border-2 sm:border-(--border-dark) hover:bg-(--surface-2) hover:shadow-sm transition-all bg-white">
							<div className="h-7 w-7 sm:h-8 sm:w-8 rounded-lg bg-linear-to-br from-purple-600 to-pink-500 flex items-center justify-center shadow-sm shrink-0">
								<svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
									<path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
								</svg>
							</div>
							<span className="font-semibold text-xs sm:text-sm text-(--color-darktext)"><T en="Drug License" hi="ड्रग लाइसेंस" /></span>
						</div>
					</div>
					</motion.div>
				</div>
			</div>
			
			<div className="relative max-w-wrap container-px mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-(--border-light) sm:border-t-2 sm:border-(--border-dark)">
				<div className="flex flex-col items-center justify-between gap-3 sm:gap-4 text-(--color-darktext) sm:flex-row text-center sm:text-left">
					<p className="text-xs sm:text-sm font-semibold whitespace-nowrap"><T en={`© ${currentYear} Jai Mata Di Enterprises. All rights reserved.`} hi={`© ${currentYear} जय माता दी एंटरप्राइजेज़. सर्वाधिकार सुरक्षित।`} /></p>
					<Link href="/contact" className="text-xs sm:text-sm text-center sm:text-right font-medium text-(--color-muted) lg:whitespace-nowrap hover:text-(--color-primary) transition-colors cursor-pointer">
						<T en="We purchase medicines directly from pharmaceutical manufacturers and supply them to local medical shops." hi="हम दवाइयाँ सीधे दवा कंपनियों से ख़रीदकर आस-पास की मेडिकल दुकानों तक पहुँचाते हैं।" />
					</Link>
				</div>
			</div>
		</footer>
	);
}


