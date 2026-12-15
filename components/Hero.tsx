"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { T } from "@/components/i18n/T";
import { tr, useLang } from "@/lib/i18n-client";

export default function Hero() {
	const lang = useLang();
	const container = {
		hidden: { opacity: 0, y: 12 },
		show: {
			opacity: 1,
			y: 0,
			transition: { staggerChildren: 0.08, delayChildren: 0.05 },
		},
	};
	const item = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } };
	return (
		<section className="relative overflow-hidden hero-gradient" role="region" aria-labelledby="home-hero-title">
			{/* Decorative background elements */}
			<div className="absolute inset-0 overflow-hidden pointer-events-none">
				<div className="absolute -top-40 -right-40 w-80 h-80 bg-(--color-primary)/5 rounded-full blur-3xl"></div>
				<div className="absolute -bottom-40 -left-40 w-80 h-80 bg-(--color-secondary)/5 rounded-full blur-3xl"></div>
			</div>
			
			<motion.div className="relative max-w-wrap container-px py-12 sm:py-16 md:py-20 lg:py-32" variants={container} initial="hidden" animate="show">
				<div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
					{/* Left Column - All Existing Content */}
					<div className="text-center lg:text-left">
						<motion.h1 
							id="home-hero-title" 
							className="heading-underline text-balance text-(length:--text-hero) font-bold tracking-tight text-(--color-darktext)" 
							variants={item}
						>
							<T en={<>Wholesale Medical &<br className="hidden sm:block" /> Surgical Supplies</>} hi={<>थोक मेडिकल और<br className="hidden sm:block" /> सर्जिकल सामान</>} />
						</motion.h1>
						<motion.p className="mt-4 sm:mt-6 max-w-2xl mx-auto lg:mx-0 text-lg sm:text-xl font-medium text-(--color-primary)" variants={item}>
							<T en="Trusted by 500+ Clinics & Hospitals" hi="500+ क्लिनिक और अस्पतालों का भरोसा" />
						</motion.p>
						<motion.p className="mt-3 sm:mt-4 max-w-3xl mx-auto lg:mx-0 text-base sm:text-lg leading-relaxed text-black" variants={item}>
							<T
								en="We purchase medicines directly from pharmaceutical manufacturers and supply them to local medical shops. Over 20+ medical shops already rely on our timely, cost-effective deliveries."
								hi="हम दवाइयाँ सीधे दवा कंपनियों से ख़रीदते हैं और आस-पास की मेडिकल दुकानों तक पहुँचाते हैं। 20+ मेडिकल दुकानें पहले से ही हमारी समय पर और किफ़ायती डिलीवरी पर भरोसा करती हैं।"
							/>
						</motion.p>
						
						{/* Search Bar */}
						<motion.div className="mt-8 sm:mt-10 max-w-2xl mx-auto lg:mx-0" variants={item}>
							<form action="/shop" method="get" className="relative">
								<input
									type="search"
									name="search"
									placeholder={tr(lang, "Search for medicines, surgical items...", "दवाइयाँ, सर्जिकल सामान खोजें...")}
									className="w-full h-12 sm:h-14 pl-4 sm:pl-6 pr-24 sm:pr-32 rounded-xl sm:rounded-2xl border border-(--border-light) sm:border-2 sm:border-(--border-dark) bg-white text-(--color-darktext) placeholder:text-(--color-muted) focus:outline-none focus:border-(--color-primary) focus:ring-2 sm:focus:ring-4 focus:ring-(--color-primary)/20 transition-all shadow-sm sm:shadow-lg text-sm sm:text-base"
								/>
								<button
									type="submit"
									className="absolute right-1.5 sm:right-2 top-1.5 sm:top-2 h-9 sm:h-10 px-4 sm:px-6 bg-white border-2 border-black text-black font-semibold rounded-lg sm:rounded-xl hover:bg-(--surface-2) hover:shadow-lg transition-all text-xs sm:text-sm"
								>
									<T en="Search" hi="खोजें" />
								</button>
							</form>
						</motion.div>
						
						<motion.div className="mt-8 sm:mt-10 flex flex-wrap justify-center lg:justify-start gap-3 sm:gap-4" variants={item}>
							<Link href="/shop" className="btn btn-primary glow text-sm sm:text-base px-6 sm:px-8 py-3 sm:py-4">
								<T en="Browse Catalogue" hi="सारे उत्पाद देखें" />
							</Link>
							<Link href="/contact" className="btn btn-outline text-sm sm:text-base px-6 sm:px-8 py-3 sm:py-4">
								<T en="Request Quote" hi="रेट पूछें" />
							</Link>
						</motion.div>
						
						{/* Trust Badges */}
						<motion.div className="mt-8 sm:mt-12 flex flex-wrap justify-center lg:justify-start items-center gap-4 sm:gap-6 lg:gap-8 text-xs sm:text-sm text-(--color-darktext)" variants={item}>
							<div className="flex items-center gap-2">
								<svg className="w-4 h-4 sm:w-5 sm:h-5 text-(--color-success) shrink-0" fill="currentColor" viewBox="0 0 20 20">
									<path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
								</svg>
								<span className="font-semibold"><T en="ISO Certified" hi="ISO प्रमाणित" /></span>
							</div>
							<div className="flex items-center gap-2">
								<svg className="w-4 h-4 sm:w-5 sm:h-5 text-(--color-success) shrink-0" fill="currentColor" viewBox="0 0 20 20">
									<path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
								</svg>
								<span className="font-semibold"><T en="GST Registered" hi="GST रजिस्टर्ड" /></span>
							</div>
							<div className="flex items-center gap-2">
								<svg className="w-4 h-4 sm:w-5 sm:h-5 text-(--color-success) shrink-0" fill="currentColor" viewBox="0 0 20 20">
									<path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
								</svg>
								<span className="font-semibold"><T en="Same-Day Dispatch" hi="उसी दिन डिस्पैच" /></span>
							</div>
						</motion.div>
					</div>

					{/* Right Column - Image */}
					<motion.div
						variants={item}
						className="hidden lg:flex items-center justify-center"
					>
						<motion.div
							initial={{ opacity: 0, scale: 0.9, x: 30 }}
							animate={{ opacity: 1, scale: 1, x: 0 }}
							transition={{ duration: 0.8, delay: 0.3 }}
							whileHover={{ scale: 1.02 }}
							className="relative w-full h-full flex items-center justify-center"
						>
							<div className="card overflow-hidden w-full border-4 border-black bg-white">
								<Image
									src="/chandan.png"
									alt={tr(lang, "Medical professional", "मेडिकल पेशेवर")}
									width={600}
									height={800}
									className="w-full h-auto object-contain"
									priority
								/>
							</div>
						</motion.div>
					</motion.div>
				</div>
			</motion.div>
		</section>
	);
}


