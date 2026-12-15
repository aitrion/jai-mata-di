'use client';

import Hero from "@/components/Hero";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import Testimonials from "@/components/Testimonials";
import { MAIN_CATEGORIES } from "@/lib/categories";
import { T } from "@/components/i18n/T";
import { tr, useLang } from "@/lib/i18n-client";

const CATEGORY_COLORS = ["from-blue-500 to-cyan-500", "from-cyan-500 to-teal-500", "from-teal-500 to-blue-500", "from-blue-600 to-cyan-600"];

export default function Home() {
	const lang = useLang();
	return (
		<div>
			<Hero />
			{/* Featured banner */}
			<section className="max-w-wrap container-px mt-8 sm:mt-12 md:mt-16">
				<motion.div
					className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-(--border-light) sm:border-2 shadow-xl-enhanced"
					initial={{ opacity: 0, y: 30, scale: 0.95 }}
					animate={{ opacity: 1, y: 0, scale: 1 }}
					whileInView={{ opacity: 1, y: 0, scale: 1 }}
					viewport={{ once: true, amount: 0.1 }}
					transition={{ duration: 0.6 }}
					whileHover={{ scale: 1.01 }}
				>
					<div className="absolute inset-0 z-10 bg-linear-to-r from-(--color-primary)/40 via-(--color-secondary)/30 to-transparent" aria-hidden="true" />
					<Image src="/a.png" alt={tr(lang, "Medicines banner", "दवाइयों का बैनर")} width={1600} height={500} className="h-48 sm:h-64 md:h-72 w-full object-cover transition-transform duration-700 hover:scale-110" priority />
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
								<T en="Premium Medical Supplies" hi="बढ़िया क्वालिटी का मेडिकल सामान" />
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
								<T en="Quality products for healthcare professionals" hi="डॉक्टरों और केमिस्टों के लिए भरोसेमंद सामान" />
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
									<T en="Explore Products" hi="उत्पाद देखें" />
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
					<h2 className="heading-underline text-2xl sm:text-3xl md:text-4xl font-bold text-(--color-darktext) mb-6 sm:mb-8 md:mb-10 text-center lg:text-left"><T en="Shop by Category" hi="कैटेगरी के हिसाब से देखें" /></h2>
					<div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
						{MAIN_CATEGORIES.map((c, idx) => ({ ...c, color: CATEGORY_COLORS[idx % CATEGORY_COLORS.length] })).map((cat, idx) => (
							<Link key={cat.name} href={`/shop?category=${encodeURIComponent(cat.name)}`}>
								<motion.div
									className="card p-6 sm:p-7 cursor-pointer group h-full flex flex-col hover:border-(--color-primary) transition-all"
									whileHover={{ y: -8, scale: 1.03 }}
									initial={{ opacity: 0, y: 20 }}
									animate={{ opacity: 1, y: 0 }}
									whileInView={{ opacity: 1, y: 0 }}
									viewport={{ once: true, amount: 0.1 }}
									transition={{ duration: 0.4, delay: idx * 0.1 }}
								>
									<div className={`h-16 w-16 sm:h-20 sm:w-20 rounded-2xl bg-linear-to-br ${cat.color} flex items-center justify-center text-3xl sm:text-4xl mb-4 shadow-lg group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shrink-0`}>
										{cat.icon}
									</div>
									<h3 className="text-lg sm:text-xl font-bold text-(--color-darktext) group-hover:text-(--color-primary) transition-colors leading-tight mb-2">
										<T en={cat.name} hi={cat.nameHi ?? cat.name} />
									</h3>
									<p className="text-sm text-slate-500 leading-snug"><T en={cat.blurb} hi={cat.blurbHi ?? cat.blurb} /></p>
									<p className="mt-auto pt-3 text-sm font-semibold text-primary"><T en="Browse products →" hi="उत्पाद देखें →" /></p>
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
						{ title: "Free Shipping", desc: "Same-day dispatch on eligible orders", icon: "🚚", titleHi: "फ़्री डिलीवरी", descHi: "लागू ऑर्डर उसी दिन भेजे जाते हैं" },
						{ title: "Competitive Pricing", desc: "Best wholesale prices in the market", icon: "💰", titleHi: "सही दाम", descHi: "बाज़ार में सबसे अच्छे थोक दाम" },
						{ title: "Trusted Supplier", desc: "500+ clinics & hospitals trust us", icon: "✅", titleHi: "भरोसेमंद सप्लायर", descHi: "500+ क्लिनिक और अस्पताल हम पर भरोसा करते हैं" },
					].map((feature, idx) => (
						<motion.div
							key={feature.title}
							className="card p-6 sm:p-7 group hover:border-(--color-primary) transition-all"
							whileHover={{ y: -6, scale: 1.02 }}
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							whileInView={{ opacity: 1, y: 0 }}
							viewport={{ once: true, amount: 0.1 }}
							transition={{ duration: 0.4, delay: idx * 0.1 }}
						>
							<div className="h-14 w-14 sm:h-16 sm:w-16 rounded-xl bg-linear-to-br from-(--color-primary) to-(--color-secondary) flex items-center justify-center text-2xl sm:text-3xl mb-4 shadow-md group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
								{feature.icon}
							</div>
							<h3 className="text-lg sm:text-xl font-bold text-(--color-darktext) group-hover:text-(--color-primary) transition-colors mb-2">
								<T en={feature.title} hi={feature.titleHi} />
							</h3>
							<p className="text-sm sm:text-base text-(--color-muted) leading-relaxed"><T en={feature.desc} hi={feature.descHi} /></p>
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
					className="card p-8 sm:p-10 md:p-12 bg-linear-to-br from-white to-(--surface-2) border-2 border-(--color-primary)/20 shadow-xl-enhanced"
				>
					<div className="grid gap-8 sm:gap-10 sm:grid-cols-3">
						{[
							{ value: "500+", label: "Trusted Partners", hint: "Clinics & Hospitals", valueHi: "500+", labelHi: "भरोसेमंद साथी", hintHi: "क्लिनिक और अस्पताल" },
							{ value: "Same‑Day", label: "Dispatch", hint: "On eligible orders", valueHi: "उसी दिन", labelHi: "डिस्पैच", hintHi: "लागू ऑर्डर पर" },
							{ value: "100%", label: "Genuine Products", hint: "Authentic assurance", valueHi: "100%", labelHi: "असली सामान", hintHi: "असली होने की गारंटी" },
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
								<div className="text-4xl sm:text-5xl md:text-6xl font-bold mb-2 sm:mb-3 bg-linear-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent"><T en={stat.value} hi={stat.valueHi} /></div>
								<div className="text-lg sm:text-xl font-semibold mb-1 sm:mb-2 text-black"><T en={stat.label} hi={stat.labelHi} /></div>
								<div className="text-sm sm:text-base text-black"><T en={stat.hint} hi={stat.hintHi} /></div>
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
					<h2 className="heading-underline text-3xl sm:text-4xl md:text-5xl font-bold text-(--color-darktext) inline-block">
						<T en="Why Choose Us" hi="हमें क्यों चुनें" />
					</h2>
					<p className="mt-4 sm:mt-6 text-base sm:text-lg md:text-xl text-black max-w-2xl mx-auto leading-relaxed">
						<T en="We are committed to providing the best wholesale medical supplies with unmatched service quality" hi="हम सबसे अच्छा थोक मेडिकल सामान और बेहतरीन सेवा देने के लिए पूरी तरह तैयार हैं" />
					</p>
				</motion.div>
				<div className="grid gap-6 sm:gap-8 sm:grid-cols-2 lg:grid-cols-4">
					{[
						{ icon: "🔒", title: "Authentic Products", desc: "100% genuine medicines from verified manufacturers", color: "from-blue-500 to-cyan-500", titleHi: "असली सामान", descHi: "जाँची-परखी कंपनियों की 100% असली दवाइयाँ" },
						{ icon: "⚡", title: "Fast Delivery", desc: "Same-day dispatch on eligible orders across Katihar", color: "from-cyan-500 to-teal-500", titleHi: "तेज़ डिलीवरी", descHi: "पूरे कटिहार में लागू ऑर्डर उसी दिन भेजे जाते हैं" },
						{ icon: "💰", title: "Best Prices", desc: "Competitive wholesale pricing for all medical shops", color: "from-teal-500 to-blue-500", titleHi: "सबसे अच्छे दाम", descHi: "सभी मेडिकल दुकानों के लिए सही थोक दाम" },
						{ icon: "🤝", title: "Trusted Partner", desc: "Serving 20+ medical shops with reliable service", color: "from-blue-600 to-cyan-600", titleHi: "भरोसेमंद साथी", descHi: "20+ मेडिकल दुकानों को भरोसेमंद सेवा" },
					].map((item, idx) => (
						<motion.div
							key={item.title}
							className="card p-6 sm:p-7 group text-center hover:border-(--color-primary) transition-all"
							whileHover={{ y: -10, scale: 1.03 }}
							initial={{ opacity: 0, y: 30 }}
							animate={{ opacity: 1, y: 0 }}
							whileInView={{ opacity: 1, y: 0 }}
							viewport={{ once: true, amount: 0.1 }}
							transition={{ duration: 0.5, delay: idx * 0.1 }}
						>
							<div className={`h-20 w-20 sm:h-24 sm:w-24 mx-auto rounded-2xl bg-linear-to-br ${item.color} flex items-center justify-center text-4xl sm:text-5xl mb-4 sm:mb-5 shadow-lg group-hover:scale-110 group-hover:rotate-6 transition-all duration-300`}>
								{item.icon}
							</div>
							<h3 className="text-lg sm:text-xl font-bold text-(--color-darktext) mb-2 sm:mb-3 group-hover:text-(--color-primary) transition-colors">
								<T en={item.title} hi={item.titleHi} />
							</h3>
							<p className="text-sm sm:text-base text-(--color-muted) leading-relaxed"><T en={item.desc} hi={item.descHi} /></p>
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
						<Image src="/b.png" alt={tr(lang, "Pharmaceuticals", "दवाइयाँ")} width={800} height={600} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-125" loading="lazy" />
						<div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
						<div className="absolute bottom-4 left-4 right-4 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
							<h3 className="font-bold text-lg mb-1"><T en="Pharmaceuticals" hi="दवाइयाँ" /></h3>
							<p className="text-sm"><T en="Wide range of medicines" hi="दवाइयों की बड़ी रेंज" /></p>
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
						<Image src="/c.png" alt={tr(lang, "Assorted medicines", "तरह-तरह की दवाइयाँ")} width={800} height={600} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-125" loading="lazy" />
						<div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
						<div className="absolute bottom-4 left-4 right-4 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
							<h3 className="font-bold text-lg mb-1"><T en="Medical Supplies" hi="मेडिकल सामान" /></h3>
							<p className="text-sm"><T en="Quality assured products" hi="क्वालिटी की गारंटी वाला सामान" /></p>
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
						<Image src="/a.png" alt={tr(lang, "Medical supplies", "मेडिकल सामान")} width={800} height={600} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-125" loading="lazy" />
						<div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
						<div className="absolute bottom-4 left-4 right-4 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
							<h3 className="font-bold text-lg mb-1"><T en="Healthcare Solutions" hi="हेल्थकेयर सेवाएँ" /></h3>
							<p className="text-sm"><T en="Comprehensive medical range" hi="मेडिकल सामान की पूरी रेंज" /></p>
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
			<section className="bg-linear-to-br from-(--surface-2) to-white mt-16 sm:mt-20 md:mt-24 py-12 sm:py-16 md:py-20">
				<div className="max-w-wrap container-px">
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true, amount: 0.1 }}
						transition={{ duration: 0.6 }}
						className="text-center mb-10 sm:mb-12 md:mb-16"
					>
						<h2 className="heading-underline text-3xl sm:text-4xl md:text-5xl font-bold text-(--color-darktext) inline-block">
							<T en="Our Services" hi="हमारी सेवाएँ" />
						</h2>
						<p className="mt-4 sm:mt-6 text-base sm:text-lg md:text-xl text-black max-w-2xl mx-auto leading-relaxed">
							<T en="Comprehensive wholesale medical supply solutions tailored for your business needs" hi="आपकी दुकान की ज़रूरत के हिसाब से थोक मेडिकल सामान की पूरी सुविधा" />
						</p>
					</motion.div>
					<div className="grid gap-6 sm:gap-8 sm:grid-cols-2 lg:grid-cols-3">
						{[
							{ icon: "📦", title: "Bulk Orders", desc: "Special pricing for large quantity orders with flexible payment terms", gradient: "from-blue-500 to-cyan-500", titleHi: "थोक ऑर्डर", descHi: "ज़्यादा मात्रा के ऑर्डर पर ख़ास दाम और भुगतान में आसानी" },
							{ icon: "🚚", title: "Express Delivery", desc: "Priority handling for urgent orders with same-day dispatch option", gradient: "from-cyan-500 to-teal-500", titleHi: "एक्सप्रेस डिलीवरी", descHi: "ज़रूरी ऑर्डर पहले भेजे जाते हैं, उसी दिन डिस्पैच की सुविधा" },
							{ icon: "📋", title: "Custom Orders", desc: "Place special orders for specific products not in regular inventory", gradient: "from-teal-500 to-blue-500", titleHi: "ख़ास ऑर्डर", descHi: "जो सामान आम तौर पर स्टॉक में नहीं रहता, उसका ख़ास ऑर्डर दें" },
							{ icon: "💳", title: "Flexible Payment", desc: "Multiple payment options including credit terms for regular customers", gradient: "from-blue-600 to-cyan-600", titleHi: "आसान भुगतान", descHi: "भुगतान के कई तरीके, पुराने ग्राहकों के लिए उधार की सुविधा भी" },
							{ icon: "📊", title: "Inventory Management", desc: "Regular stock updates and availability notifications for your convenience", gradient: "from-cyan-600 to-teal-600", titleHi: "स्टॉक की जानकारी", descHi: "आपकी सुविधा के लिए स्टॉक और उपलब्धता की लगातार जानकारी" },
							{ icon: "🎯", title: "Product Consultation", desc: "Expert advice on product selection and medical supply recommendations", gradient: "from-teal-600 to-blue-600", titleHi: "सामान चुनने में सलाह", descHi: "सही उत्पाद और मेडिकल सामान चुनने में जानकार सलाह" },
						].map((service, idx) => (
							<motion.div
								key={service.title}
								className="card p-6 sm:p-7 group hover:border-(--color-primary) transition-all"
								whileHover={{ y: -8, scale: 1.02 }}
								initial={{ opacity: 0, y: 30 }}
								animate={{ opacity: 1, y: 0 }}
								whileInView={{ opacity: 1, y: 0 }}
								viewport={{ once: true, amount: 0.1 }}
								transition={{ duration: 0.5, delay: idx * 0.1 }}
							>
								<div className={`h-16 w-16 sm:h-20 sm:w-20 rounded-xl bg-linear-to-br ${service.gradient} flex items-center justify-center text-3xl sm:text-4xl mb-4 sm:mb-5 shadow-lg group-hover:scale-110 group-hover:rotate-6 transition-all duration-300`}>
									{service.icon}
								</div>
								<h3 className="text-xl sm:text-2xl font-bold text-(--color-darktext) mb-2 sm:mb-3 group-hover:text-(--color-primary) transition-colors">
									<T en={service.title} hi={service.titleHi} />
								</h3>
								<p className="text-sm sm:text-base text-(--color-muted) leading-relaxed"><T en={service.desc} hi={service.descHi} /></p>
							</motion.div>
						))}
					</div>
				</div>
			</section>

			{/* Contact snippet with map */}
			<section className="max-w-wrap container-px mt-16 sm:mt-20 md:mt-24">
				<div className="grid gap-6 sm:gap-8 lg:grid-cols-2">
				<motion.div
					className="card p-6 sm:p-8 md:p-10 hover:border-(--color-primary) transition-all"
					initial={{ opacity: 0, x: -30 }}
					animate={{ opacity: 1, x: 0 }}
					whileInView={{ opacity: 1, x: 0 }}
					viewport={{ once: true, amount: 0.1 }}
					transition={{ duration: 0.6 }}
				>
					<div className="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
						<div className="h-12 w-12 sm:h-14 sm:w-14 rounded-xl bg-linear-to-br from-(--color-primary) to-(--color-secondary) flex items-center justify-center text-2xl sm:text-3xl shadow-lg">
							📞
						</div>
						<h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-(--color-darktext)"><T en="Get in touch" hi="संपर्क करें" /></h2>
					</div>
					<p className="mt-4 sm:mt-6 text-base sm:text-lg text-(--color-muted) leading-relaxed">
						<T
							en={<>
								Jai Mata Di Enterprises — Katihar, Bihar (854104). Call{" "}
								<a
									className="font-semibold text-(--color-primary) hover:text-(--color-secondary) transition-colors underline underline-offset-2"
									href="tel:+918789853926"
								>
									+91 87898 53926
								</a>{" "}
								or drop us a message. We&apos;re here to help with all your medical supply needs.
							</>}
							hi={<>
								जय माता दी एंटरप्राइजेज़ — कटिहार, बिहार (854104)।{" "}
								<a
									className="font-semibold text-(--color-primary) hover:text-(--color-secondary) transition-colors underline underline-offset-2"
									href="tel:+918789853926"
								>
									+91 87898 53926
								</a>{" "}
								पर कॉल करें या हमें मैसेज भेजें। मेडिकल सामान की हर ज़रूरत में हम आपकी मदद के लिए हैं।
							</>}
						/>
					</p>
					<div className="mt-6 sm:mt-8 flex flex-wrap gap-3 sm:gap-4">
						<a className="btn btn-primary shadow-glow-hover text-sm sm:text-base" href="/contact"><T en="Contact Form" hi="संपर्क फ़ॉर्म" /></a>
						<a className="btn btn-outline text-sm sm:text-base" href="tel:+918789853926"><T en="Call Now" hi="अभी कॉल करें" /></a>
						<a className="btn btn-ghost text-sm sm:text-base" href="https://wa.me/918789853926" target="_blank" rel="noreferrer">
							WhatsApp
						</a>
					</div>
					<div className="mt-6 sm:mt-8 pt-6 sm:pt-8 border-t border-(--border-light)">
						<div className="grid grid-cols-2 gap-4 sm:gap-6 text-sm sm:text-base">
							<div>
								<div className="text-(--color-muted) font-medium mb-1 sm:mb-2"><T en="Business Hours" hi="खुलने का समय" /></div>
								<div className="font-semibold text-(--color-darktext)"><T en="Mon - Sat: 9AM - 7PM" hi="सोम - शनि: सुबह 9 - शाम 7" /></div>
							</div>
							<div>
								<div className="text-(--color-muted) font-medium mb-1 sm:mb-2"><T en="Response Time" hi="जवाब का समय" /></div>
								<div className="font-semibold text-(--color-darktext)"><T en="Within 2 hours" hi="2 घंटे के अंदर" /></div>
							</div>
						</div>
					</div>
				</motion.div>
				<motion.div
					className="card overflow-hidden hover:border-(--color-primary) transition-all"
					initial={{ opacity: 0, x: 30 }}
					animate={{ opacity: 1, x: 0 }}
					whileInView={{ opacity: 1, x: 0 }}
					viewport={{ once: true, amount: 0.1 }}
					transition={{ duration: 0.6 }}
				>
					<iframe
						title={tr(lang, "Map: Jai Mata Di Enterprises, Katihar, Bihar", "नक्शा: जय माता दी एंटरप्राइजेज़, कटिहार, बिहार")}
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
