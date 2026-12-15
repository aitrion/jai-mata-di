"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import Link from "next/link";
import { T } from "@/components/i18n/T";
import { tr, useLang } from "@/lib/i18n-client";

export default function AboutPage() {
	const lang = useLang();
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
			<section className="relative overflow-hidden hero-gradient border-b border-(--color-border-light)">
				{/* Decorative background elements */}
				<div className="absolute inset-0 overflow-hidden pointer-events-none">
					<div className="absolute -top-40 -right-40 w-80 h-80 bg-(--color-primary)/5 rounded-full blur-3xl"></div>
					<div className="absolute -bottom-40 -left-40 w-80 h-80 bg-(--color-secondary)/5 rounded-full blur-3xl"></div>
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
									alt={tr(lang, "Jai Mata Di Enterprises logo", "जय माता दी एंटरप्राइजेज़ लोगो")}
									width={100}
									height={100}
									className="rounded-2xl ring-4 ring-(--color-primary)/20 shadow-xl"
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
									alt={tr(lang, "Rani Kumari - Proprietor", "रानी कुमारी - प्रोप्राइटर")}
									width={120}
									height={120}
									className="rounded-2xl ring-4 ring-(--color-primary)/20 shadow-xl mx-auto object-cover"
									priority
								/>
								<p className="mt-2 text-sm font-semibold text-(--color-darktext)"><T en="Mrs. Rani Kumari" hi="श्रीमती रानी कुमारी" /></p>
								<p className="text-xs text-(--color-muted)"><T en="Proprietor" hi="प्रोप्राइटर" /></p>
							</motion.div>
						</div>
						<div className="flex-1">
							<h1 className="heading-underline text-(length:--text-h1) font-bold tracking-tight text-(--color-darktext)">
								<T en="About Jai Mata Di Enterprises" hi="जय माता दी एंटरप्राइजेज़ के बारे में" />
							</h1>
							<p className="mt-6 max-w-3xl text-lg leading-relaxed text-black">
								<T
									en={<>
										Jai Mata Di Enterprises is a trusted wholesale medical supplier serving the Katihar region with genuine pharmaceutical products. 
										Founded and led by <strong className="text-(--color-primary)">Mrs. Rani Kumari</strong>, we have built a reputation for authenticity, 
										competitive pricing, and reliable service.
									</>}
									hi={<>
										जय माता दी एंटरप्राइजेज़ कटिहार क्षेत्र में असली दवाइयों का भरोसेमंद थोक सप्लायर है।{" "}
										<strong className="text-(--color-primary)">श्रीमती रानी कुमारी</strong> द्वारा शुरू और संचालित, हमने असली माल,{" "}
										सही कीमत और भरोसेमंद सेवा के लिए अपनी पहचान बनाई है।
									</>}
								/>
							</p>
							<p className="mt-4 max-w-3xl text-lg leading-relaxed text-black">
								<T
									en={<>
										We purchase medicines directly from pharmaceutical manufacturers and supply them to local medical shops, ensuring 
										<strong className="text-(--color-darktext)"> 20+ medical shops</strong> receive authentic products with prompt deliveries. 
										Our commitment to quality and customer satisfaction has made us a preferred partner in the healthcare supply chain.
									</>}
									hi={<>
										हम दवाइयाँ सीधे दवा कंपनियों से खरीदते हैं और आस-पास की मेडिकल दुकानों तक पहुँचाते हैं, ताकि{" "}
										<strong className="text-(--color-darktext)">20+ मेडिकल दुकानों</strong> को असली माल समय पर मिले।{" "}
										क्वालिटी और ग्राहकों की संतुष्टि पर हमारे ध्यान की वजह से दवा सप्लाई में लोग हम पर भरोसा करते हैं।
									</>}
								/>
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
							{ icon: "🏥", label: "Medical Shops", labelHi: "मेडिकल दुकानें", value: "20+", valueHi: "20+", desc: "Served", descHi: "हमसे जुड़ी", gradient: "from-blue-500 to-cyan-500" },
							{ icon: "⚡", label: "Turnaround", labelHi: "तेज़ सेवा", value: "Same-Day", valueHi: "उसी दिन", desc: "Dispatch", descHi: "डिस्पैच", gradient: "from-cyan-500 to-teal-500" },
							{ icon: "✅", label: "Assurance", labelHi: "गारंटी", value: "100%", valueHi: "100%", desc: "Genuine Products", descHi: "असली माल", gradient: "from-teal-500 to-blue-500" },
						].map((stat) => (
							<motion.div
								key={stat.label}
								variants={item}
								whileHover={{ y: -8, scale: 1.02 }}
								className="card p-6 group"
							>
								<div className={`h-16 w-16 rounded-2xl bg-linear-to-br ${stat.gradient} flex items-center justify-center text-3xl mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
									{stat.icon}
								</div>
								<div className="text-sm font-semibold text-(--color-primary) mb-1"><T en={stat.label} hi={stat.labelHi} /></div>
								<div className="text-2xl font-bold text-(--color-darktext)"><T en={stat.value} hi={stat.valueHi} /></div>
								<div className="text-sm text-(--color-muted) mt-1"><T en={stat.desc} hi={stat.descHi} /></div>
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
					<h2 className="heading-underline text-(length:--text-h2) font-bold text-(--color-darktext) text-center mb-12">
						<T en="How We Work" hi="हम कैसे काम करते हैं" />
					</h2>
					<div className="grid gap-8 sm:grid-cols-3">
						{[
							{
								number: "01",
								title: "Procurement",
								titleHi: "ख़रीद",
								description: "We source medicines directly from certified pharmaceutical manufacturers, ensuring authenticity and competitive pricing.",
								descriptionHi: "हम दवाइयाँ सीधे प्रमाणित दवा कंपनियों से लेते हैं, जिससे माल असली रहे और कीमत सही मिले।",
								icon: "📦",
								color: "from-blue-500 to-cyan-500",
							},
							{
								number: "02",
								title: "Quality Check",
								titleHi: "क्वालिटी जाँच",
								description: "Every batch is verified for authenticity, expiry dates, and proper storage. We maintain cold-chain protocols where required.",
								descriptionHi: "हर बैच की असलियत, एक्सपायरी डेट और सही स्टोरेज की जाँच होती है। जहाँ ज़रूरी हो, कोल्ड-चेन का पूरा ध्यान रखते हैं।",
								icon: "🔍",
								color: "from-cyan-500 to-teal-500",
							},
							{
								number: "03",
								title: "Distribution",
								titleHi: "सप्लाई",
								description: "Timely delivery to local medical shops with flexible minimum order quantities and same-day dispatch on eligible orders.",
								descriptionHi: "आस-पास की मेडिकल दुकानों तक समय पर डिलीवरी, कम से कम ऑर्डर में छूट, और लायक ऑर्डर पर उसी दिन डिस्पैच।",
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
								<div className={`absolute top-0 right-0 w-32 h-32 bg-linear-to-br ${step.color} opacity-10 rounded-full blur-2xl`}></div>
								<div className="relative">
									<div className="flex items-center gap-4 mb-4">
										<div className={`h-14 w-14 rounded-xl bg-linear-to-br ${step.color} flex items-center justify-center text-2xl shadow-lg`}>
											{step.icon}
										</div>
										<div>
											<div className="text-xs font-bold text-(--color-primary) mb-1"><T en={`STEP ${step.number}`} hi={`स्टेप ${step.number}`} /></div>
											<h3 className="text-xl font-bold text-(--color-darktext)"><T en={step.title} hi={step.titleHi} /></h3>
										</div>
									</div>
									<p className="text-(--color-muted) leading-relaxed"><T en={step.description} hi={step.descriptionHi} /></p>
								</div>
							</motion.div>
						))}
					</div>
				</motion.div>
			</section>

			{/* Values Section */}
			<section className="bg-linear-to-br from-(--surface-2) to-white py-16">
				<div className="max-w-wrap container-px">
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.3 }}
						className="text-center mb-12"
					>
						<h2 className="heading-underline text-(length:--text-h2) font-bold text-(--color-darktext) inline-block">
							<T en="Our Core Values" hi="हमारे मूल सिद्धांत" />
						</h2>
						<p className="mt-4 text-lg text-black max-w-2xl mx-auto">
							<T en="The principles that guide everything we do" hi="वो बातें जिन पर हमारा हर काम टिका है" />
						</p>
					</motion.div>
					<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
						{[
							{ icon: "💎", title: "Authenticity", titleHi: "असली माल", desc: "100% genuine products from verified manufacturers", descHi: "भरोसेमंद कंपनियों का 100% असली माल" },
							{ icon: "🤝", title: "Trust", titleHi: "भरोसा", desc: "Building lasting relationships with our partners", descHi: "अपने साथियों से लंबे रिश्ते बनाना" },
							{ icon: "⚡", title: "Efficiency", titleHi: "तेज़ी", desc: "Fast processing and same-day dispatch", descHi: "ऑर्डर पर तुरंत काम और उसी दिन डिस्पैच" },
							{ icon: "💰", title: "Value", titleHi: "सही दाम", desc: "Competitive pricing without compromising quality", descHi: "क्वालिटी से समझौता किए बिना सही कीमत" },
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
								<h3 className="font-bold text-lg text-(--color-darktext) mb-2"><T en={value.title} hi={value.titleHi} /></h3>
								<p className="text-sm text-(--color-muted)"><T en={value.desc} hi={value.descHi} /></p>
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
					<h2 className="heading-underline text-(length:--text-h2) font-bold text-(--color-darktext) inline-block">
						<T en="Our Journey" hi="हमारा सफ़र" />
					</h2>
				</motion.div>
				<div className="relative">
					{/* Timeline line */}
					<div className="absolute left-8 top-0 bottom-0 w-0.5 bg-linear-to-b from-(--color-primary) to-(--color-secondary) hidden sm:block"></div>
					<div className="space-y-8">
						{[
							{
								year: "Foundation",
								yearHi: "शुरुआत",
								title: "The Beginning",
								titleHi: "पहला कदम",
								description: "Started operations with a clear vision: to provide genuine medicines and timely supply to medical shops in the Katihar region.",
								descriptionHi: "एक साफ़ लक्ष्य के साथ काम शुरू किया: कटिहार क्षेत्र की मेडिकल दुकानों को असली दवाइयाँ और समय पर सप्लाई देना।",
								icon: "🌱",
							},
							{
								year: "Growth",
								yearHi: "बढ़त",
								title: "Expanding Network",
								titleHi: "बढ़ता नेटवर्क",
								description: "Expanded our network to serve 20+ medical shops, building trust through authentic products and reliable service.",
								descriptionHi: "असली माल और भरोसेमंद सेवा से भरोसा जीतते हुए, आज हम 20+ मेडिकल दुकानों को सेवा देते हैं।",
								icon: "📈",
							},
							{
								year: "Today",
								yearHi: "आज",
								title: "Continuous Improvement",
								titleHi: "लगातार बेहतर",
								description: "Continuing to enhance our services with better pricing, fresh inventory, and improved delivery reliability for our partners.",
								descriptionHi: "बेहतर कीमत, ताज़ा स्टॉक और भरोसेमंद डिलीवरी के साथ हम अपने साथियों के लिए सेवा लगातार बेहतर कर रहे हैं।",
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
								<div className="shrink-0">
									<div className="h-16 w-16 rounded-full bg-linear-to-br from-(--color-primary) to-(--color-secondary) flex items-center justify-center text-2xl shadow-lg relative z-10">
										{milestone.icon}
									</div>
								</div>
								<div className="flex-1 card p-6">
									<div className="text-sm font-bold text-(--color-primary) mb-2"><T en={milestone.year} hi={milestone.yearHi} /></div>
									<h3 className="text-xl font-bold text-(--color-darktext) mb-3"><T en={milestone.title} hi={milestone.titleHi} /></h3>
									<p className="text-(--color-muted) leading-relaxed"><T en={milestone.description} hi={milestone.descriptionHi} /></p>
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
						<h2 className="text-3xl font-bold mb-4 text-black"><T en="Ready to Partner With Us?" hi="क्या आप हमारे साथ जुड़ना चाहते हैं?" /></h2>
						<p className="text-lg mb-8 max-w-2xl mx-auto text-black">
							<T
								en="Join 20+ medical shops already benefiting from our authentic products and reliable service."
								hi="उन 20+ मेडिकल दुकानों से जुड़ें जो पहले से हमारे असली माल और भरोसेमंद सेवा का फ़ायदा उठा रही हैं।"
							/>
						</p>
						<div className="flex flex-wrap justify-center gap-4">
							<Link href="/contact" className="btn border-2 border-black text-black bg-white hover:bg-gray-100 px-8 py-4 text-lg font-semibold">
								<T en="Get in Touch" hi="संपर्क करें" />
							</Link>
							<a href="tel:+918789853926" className="btn border-2 border-black text-black bg-white hover:bg-gray-100 px-8 py-4 text-lg font-semibold">
								<T en="Call +91 87898 53926" hi="कॉल करें +91 87898 53926" />
							</a>
						</div>
						<div className="mt-8 pt-8 border-t-2 border-black">
							<p className="text-sm text-black">
								<strong>GST:</strong> 10GZAPK5843L1ZB | <strong><T en="Location:" hi="पता:" /></strong> <T en="Katihar, Bihar (854104)" hi="कटिहार, बिहार (854104)" />
							</p>
						</div>
					</motion.div>
				</div>
			</section>
		</div>
	);
}


