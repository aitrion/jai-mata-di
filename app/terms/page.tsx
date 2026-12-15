"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { T } from "@/components/i18n/T";

export default function TermsPage() {
	const container = {
		hidden: { opacity: 0 },
		show: {
			opacity: 1,
			transition: { staggerChildren: 0.08, delayChildren: 0.1 },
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
				<div className="absolute inset-0 overflow-hidden pointer-events-none">
					<div className="absolute -top-40 -right-40 w-80 h-80 bg-(--color-primary)/5 rounded-full blur-3xl"></div>
					<div className="absolute -bottom-40 -left-40 w-80 h-80 bg-(--color-secondary)/5 rounded-full blur-3xl"></div>
				</div>

				<div className="relative max-w-wrap container-px py-16 sm:py-24">
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.3 }}
					>
						<h1 className="heading-underline text-(length:--text-h1) font-bold tracking-wide text-(--color-darktext) inline-block">
							<T en={<>Terms & Conditions</>} hi={<>नियम और शर्तें</>} />
						</h1>
						<p className="mt-4 max-w-2xl text-lg text-(--color-muted) leading-relaxed">
							<T en="Please read these terms and conditions carefully before using our services or placing an order with Jai Mata Di Enterprises." hi="जय माता दी एंटरप्राइजेज़ की सेवाएँ इस्तेमाल करने या ऑर्डर देने से पहले कृपया ये नियम और शर्तें ध्यान से पढ़ें।" />
						</p>
						<p className="mt-2 text-sm text-(--color-muted)">
							<T en="Last updated:" hi="पिछला अपडेट:" />{" "}{new Date().toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })}
						</p>
					</motion.div>
				</div>
			</section>

			{/* Terms Content */}
			<section className="max-w-wrap container-px py-12 sm:py-16">
				<motion.div
					variants={container}
					initial="hidden"
					animate="show"
					className="max-w-4xl mx-auto"
				>
					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4"><T en="1. Introduction" hi="1. परिचय" /></h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							<T en={<>Welcome to Jai Mata Di Enterprises. These Terms and Conditions (&quot;Terms&quot;) govern your use of our website and services. By accessing or using our services, you agree to be bound by these Terms.</>} hi={<>जय माता दी एंटरप्राइजेज़ में आपका स्वागत है। ये नियम और शर्तें (&quot;शर्तें&quot;) हमारी वेबसाइट और सेवाओं के इस्तेमाल पर लागू होती हैं। हमारी सेवाओं का इस्तेमाल करके आप इन शर्तों को मानने के लिए सहमत होते हैं।</>} />
						</p>
						<p className="text-(--color-muted) leading-relaxed">
							<T en="Jai Mata Di Enterprises is a wholesale medical supplier located in Katihar, Bihar (854104), operating under GST number 10GZAPK5843L1ZB. We supply genuine pharmaceutical products directly from manufacturers to registered medical shops and healthcare institutions." hi="जय माता दी एंटरप्राइजेज़ कटिहार, बिहार (854104) में स्थित एक थोक मेडिकल सप्लायर है, जिसका GST नंबर 10GZAPK5843L1ZB है। हम असली दवाइयाँ सीधे कंपनियों से लेकर रजिस्टर्ड मेडिकल दुकानों और अस्पताल-क्लिनिक जैसी स्वास्थ्य संस्थाओं को सप्लाई करते हैं।" />
						</p>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4"><T en="2. Eligibility" hi="2. कौन ऑर्डर कर सकता है" /></h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							<T en="Our services are available only to:" hi="हमारी सेवाएँ सिर्फ़ इनके लिए हैं:" />
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li><T en="Registered medical shops with valid drug licenses" hi="वैध ड्रग लाइसेंस वाली रजिस्टर्ड मेडिकल दुकानें" /></li>
							<li><T en="Licensed healthcare institutions (hospitals, clinics)" hi="लाइसेंस वाली स्वास्थ्य संस्थाएँ (अस्पताल, क्लिनिक)" /></li>
							<li><T en="Authorized pharmaceutical distributors" hi="अधिकृत दवा डिस्ट्रीब्यूटर" /></li>
							<li><T en="Entities with valid GST registration (for wholesale purchases)" hi="वैध GST रजिस्ट्रेशन वाले कारोबार (थोक खरीद के लिए)" /></li>
						</ul>
						<p className="text-(--color-muted) leading-relaxed mt-4">
							<T en="By using our services, you represent and warrant that you meet these eligibility requirements and have the legal capacity to enter into binding contracts." hi="हमारी सेवाओं का इस्तेमाल करके आप यह पक्का करते हैं कि आप ऊपर दी गई शर्तें पूरी करते हैं और आपको क़ानूनी तौर पर पक्का समझौता (कॉन्ट्रैक्ट) करने का अधिकार है।" />
						</p>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4"><T en="3. Product Information" hi="3. उत्पाद की जानकारी" /></h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							<T en="We strive to provide accurate product information, including:" hi="हम उत्पाद की सही जानकारी देने की पूरी कोशिश करते हैं, जैसे:" />
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li><T en="Product names, brands, and manufacturers" hi="उत्पाद का नाम, ब्रांड और बनाने वाली कंपनी" /></li>
							<li><T en="Pack sizes and specifications" hi="पैक साइज़ और बाकी विवरण" /></li>
							<li><T en="Wholesale prices and MRP" hi="थोक कीमत और MRP" /></li>
							<li><T en="Stock availability" hi="स्टॉक की उपलब्धता" /></li>
							<li><T en="HSN codes and GST information" hi="HSN कोड और GST की जानकारी" /></li>
						</ul>
						<p className="text-(--color-muted) leading-relaxed mt-4">
							<T en="However, product information may be subject to change without notice. We reserve the right to correct any errors, inaccuracies, or omissions. Prices and availability are subject to change at any time." hi="फिर भी, उत्पाद की जानकारी बिना बताए बदल सकती है। किसी भी गलती, कमी या छूटी हुई जानकारी को ठीक करने का अधिकार हमारे पास है। कीमतें और उपलब्धता कभी भी बदल सकती हैं।" />
						</p>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4"><T en="4. Orders and Payments" hi="4. ऑर्डर और भुगतान" /></h2>
						<h3 className="text-xl font-semibold text-(--color-darktext) mb-3 mt-4"><T en="4.1 Order Process" hi="4.1 ऑर्डर कैसे करें" /></h3>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							<T en="Orders can be placed through:" hi="ऑर्डर इन तरीकों से दिए जा सकते हैं:" />
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li><T en="Phone: +91 87898 53926" hi="फ़ोन: +91 87898 53926" /></li>
							<li>WhatsApp: +91 87898 53926</li>
							<li><T en="Contact form on our website" hi="हमारी वेबसाइट का संपर्क फ़ॉर्म" /></li>
							<li><T en="In-person at our office in Katihar, Bihar" hi="कटिहार, बिहार में हमारे ऑफ़िस आकर" /></li>
						</ul>

						<h3 className="text-xl font-semibold text-(--color-darktext) mb-3 mt-6"><T en="4.2 Pricing" hi="4.2 कीमतें" /></h3>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							<T en="All prices are displayed in Indian Rupees (₹) and are exclusive of GST unless stated otherwise. Wholesale prices are subject to:" hi="सभी कीमतें भारतीय रुपये (₹) में दिखाई जाती हैं और जब तक अलग से न लिखा हो, इनमें GST शामिल नहीं है। थोक कीमतें इन बातों पर निर्भर करती हैं:" />
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li><T en="Minimum order quantities as specified" hi="तय की गई कम से कम ऑर्डर मात्रा" /></li>
							<li><T en="Order volume and business relationship" hi="ऑर्डर का साइज़ और हमारे साथ आपका कारोबारी रिश्ता" /></li>
							<li><T en="Current market rates and manufacturer pricing" hi="बाज़ार का मौजूदा रेट और कंपनी की कीमत" /></li>
						</ul>

						<h3 className="text-xl font-semibold text-(--color-darktext) mb-3 mt-6"><T en="4.3 Payment Terms" hi="4.3 भुगतान की शर्तें" /></h3>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							<T en="Payment can be made through:" hi="भुगतान इन तरीकों से किया जा सकता है:" />
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li><T en="Cash on delivery (COD) for eligible orders" hi="योग्य ऑर्डर पर कैश ऑन डिलीवरी (COD)" /></li>
							<li><T en="Bank transfer/NEFT/RTGS" hi="बैंक ट्रांसफ़र/NEFT/RTGS" /></li>
							<li><T en="Credit terms (subject to credit approval and established business relationship)" hi="उधार (क्रेडिट मंज़ूरी और पुराने कारोबारी रिश्ते पर निर्भर)" /></li>
							<li><T en="Cheque payment (subject to clearance)" hi="चेक से भुगतान (चेक क्लियर होने पर)" /></li>
						</ul>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4"><T en="5. Delivery and Shipping" hi="5. डिलीवरी और शिपिंग" /></h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							<T en="We aim to dispatch eligible orders on the same day or within 1-2 business days. Delivery terms include:" hi="हमारी कोशिश रहती है कि योग्य ऑर्डर उसी दिन या 1-2 कामकाजी दिनों में भेज दिए जाएँ। डिलीवरी की शर्तें:" />
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li><T en="Delivery locations primarily within Katihar and surrounding areas" hi="डिलीवरी मुख्य रूप से कटिहार और आसपास के इलाकों में" /></li>
							<li><T en="Delivery charges may apply based on location and order value" hi="जगह और ऑर्डर की रकम के हिसाब से डिलीवरी चार्ज लग सकता है" /></li>
							<li><T en="Free delivery may be available for bulk orders (terms and conditions apply)" hi="बल्क ऑर्डर पर फ़्री डिलीवरी मिल सकती है (नियम और शर्तें लागू)" /></li>
							<li><T en="Delivery timelines are estimates and may vary due to external factors" hi="डिलीवरी का समय अंदाज़ा है, बाहरी कारणों से आगे-पीछे हो सकता है" /></li>
							<li><T en="Customer is responsible for providing accurate delivery address" hi="सही डिलीवरी पता देना ग्राहक की ज़िम्मेदारी है" /></li>
						</ul>
						<p className="text-(--color-muted) leading-relaxed mt-4">
							<T en="We are not liable for delays caused by factors beyond our control, including but not limited to weather conditions, transportation issues, or government regulations." hi="जो कारण हमारे बस में नहीं हैं, उनसे होने वाली देरी के लिए हम ज़िम्मेदार नहीं हैं, जैसे मौसम, ट्रांसपोर्ट की दिक्कत या सरकारी नियम (और ऐसे दूसरे कारण भी)।" />
						</p>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4"><T en="6. Product Quality and Authenticity" hi="6. उत्पाद की क्वालिटी और असलियत" /></h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							<T en="We guarantee:" hi="हम गारंटी देते हैं:" />
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li><T en="100% genuine products sourced directly from verified pharmaceutical manufacturers" hi="100% असली उत्पाद, सीधे जाँची-परखी दवा कंपनियों से" /></li>
							<li><T en="Products with valid expiry dates and proper storage conditions" hi="सही एक्सपायरी डेट वाले और ठीक से रखे गए उत्पाद" /></li>
							<li><T en="Compliance with all applicable regulations and standards" hi="सभी लागू नियमों और मानकों का पालन" /></li>
							<li><T en="Proper handling of temperature-sensitive products (cold chain maintenance)" hi="ठंडे तापमान में रखी जाने वाली दवाइयों की सही देखभाल (कोल्ड चेन)" /></li>
						</ul>
						<p className="text-(--color-muted) leading-relaxed mt-4">
							<T en="Customers must inspect products upon delivery and report any discrepancies, damages, or quality issues within 24 hours of receipt." hi="ग्राहक डिलीवरी मिलते ही सामान जाँच लें, और कोई भी गड़बड़ी, टूट-फूट या क्वालिटी की समस्या सामान मिलने के 24 घंटे के अंदर बताएँ।" />
						</p>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4"><T en="7. Returns and Refunds" hi="7. वापसी और रिफ़ंड" /></h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							<T en="Returns are accepted only under the following circumstances:" hi="सामान सिर्फ़ इन हालात में वापस लिया जाता है:" />
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li><T en="Damaged or defective products received" hi="टूटा-फूटा या ख़राब सामान मिला हो" /></li>
							<li><T en="Wrong products delivered (our error)" hi="गलत सामान डिलीवर हुआ हो (हमारी गलती से)" /></li>
							<li><T en="Products with manufacturing defects" hi="सामान में बनावट (मैन्युफ़ैक्चरिंग) की ख़राबी हो" /></li>
							<li><T en="Expired products delivered (subject to verification)" hi="एक्सपायर्ड सामान डिलीवर हुआ हो (जाँच के बाद)" /></li>
						</ul>
						<p className="text-(--color-muted) leading-relaxed mt-4">
							<T en="Returns must be initiated within 24 hours of delivery. All returns are subject to inspection and approval. Refunds will be processed through the original payment method within 7-10 business days after approval." hi="वापसी की माँग डिलीवरी के 24 घंटे के अंदर करनी होगी। हर वापसी जाँच और मंज़ूरी के बाद ही होगी। मंज़ूरी के बाद 7-10 कामकाजी दिनों में रिफ़ंड उसी तरीके से किया जाएगा जिससे भुगतान हुआ था।" />
						</p>
						<p className="text-(--color-muted) leading-relaxed mt-4 font-semibold">
							<T en="Note: Returns are not accepted for:" hi="ध्यान दें: इन मामलों में वापसी नहीं होगी:" />
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4 mt-2">
							<li><T en="Products that have been opened or used" hi="जो सामान खोला या इस्तेमाल किया जा चुका हो" /></li>
							<li><T en="Special order items or customized products" hi="ख़ास ऑर्डर पर मँगाया गया या आपकी ज़रूरत के हिसाब से बनाया गया सामान" /></li>
							<li><T en="Products returned after the specified time period" hi="तय समय के बाद लौटाया गया सामान" /></li>
						</ul>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4"><T en="8. Limitation of Liability" hi="8. हमारी ज़िम्मेदारी की सीमा" /></h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							<T en="To the maximum extent permitted by law:" hi="क़ानून जितनी इजाज़त देता है, उस हद तक:" />
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li><T en="We are not liable for any indirect, incidental, or consequential damages arising from the use of our products or services" hi="हमारे उत्पादों या सेवाओं के इस्तेमाल से होने वाले किसी भी अप्रत्यक्ष, अचानक हुए या बाद में उसके नतीजे से होने वाले नुकसान के लिए हम ज़िम्मेदार नहीं हैं" /></li>
							<li><T en="Our total liability shall not exceed the value of the specific order in question" hi="किसी भी मामले में हमारी कुल ज़िम्मेदारी उस ऑर्डर की रकम से ज़्यादा नहीं होगी" /></li>
							<li><T en="We are not responsible for misuse of products or failure to follow manufacturer instructions" hi="उत्पाद के गलत इस्तेमाल या कंपनी के निर्देश न मानने के लिए हम ज़िम्मेदार नहीं हैं" /></li>
							<li><T en="We are not liable for delays or failures due to circumstances beyond our reasonable control" hi="जो हालात सही मायने में हमारे बस में नहीं हैं, उनसे होने वाली देरी या चूक के लिए हम ज़िम्मेदार नहीं हैं" /></li>
						</ul>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4"><T en="9. Intellectual Property" hi="9. बौद्धिक संपदा (कॉपीराइट)" /></h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							<T en="All content on this website, including but not limited to text, graphics, logos, images, and software, is the property of Jai Mata Di Enterprises or its content suppliers and is protected by Indian and international copyright laws." hi="इस वेबसाइट की सारी सामग्री, जैसे टेक्स्ट, ग्राफ़िक्स, लोगो, फ़ोटो और सॉफ़्टवेयर (और इनके अलावा भी), जय माता दी एंटरप्राइजेज़ या उसके कंटेंट सप्लायर की संपत्ति है और भारतीय व अंतरराष्ट्रीय कॉपीराइट क़ानूनों से सुरक्षित है।" />
						</p>
						<p className="text-(--color-muted) leading-relaxed">
							<T en="You may not reproduce, distribute, modify, or create derivative works from any content without our express written permission." hi="हमारी साफ़ लिखित इजाज़त के बिना आप किसी भी सामग्री की कॉपी नहीं कर सकते, उसे बाँट नहीं सकते, बदल नहीं सकते, और न ही उससे कोई नई चीज़ बना सकते हैं।" />
						</p>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4"><T en="10. Privacy" hi="10. प्राइवेसी" /></h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							<T
								en={<>
									Your use of our services is also governed by our Privacy Policy. Please review our{" "}
									<Link href="/privacy" className="text-(--color-primary) hover:text-(--color-secondary) underline underline-offset-2 font-semibold">
										Privacy Policy
									</Link>{" "}
									to understand how we collect, use, and protect your personal information.
								</>}
								hi={<>
									हमारी सेवाओं के इस्तेमाल पर हमारी प्राइवेसी पॉलिसी भी लागू होती है। हम आपकी निजी जानकारी कैसे लेते हैं, इस्तेमाल करते हैं और सुरक्षित रखते हैं, यह समझने के लिए कृपया हमारी{" "}
									<Link href="/privacy" className="text-(--color-primary) hover:text-(--color-secondary) underline underline-offset-2 font-semibold">
										प्राइवेसी पॉलिसी
									</Link>{" "}
									पढ़ें।
								</>}
							/>
						</p>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4"><T en="11. Governing Law and Jurisdiction" hi="11. लागू क़ानून और अदालत" /></h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							<T en="These Terms shall be governed by and construed in accordance with the laws of India. Any disputes arising out of or in connection with these Terms shall be subject to the exclusive jurisdiction of the courts in Katihar, Bihar, India." hi="ये शर्तें भारत के क़ानूनों के अनुसार लागू होंगी और उन्हीं के हिसाब से समझी जाएँगी। इन शर्तों से जुड़ा कोई भी विवाद सिर्फ़ कटिहार, बिहार, भारत की अदालतों में ही सुना जाएगा।" />
						</p>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4"><T en="12. Changes to Terms" hi="12. शर्तों में बदलाव" /></h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							<T en="We reserve the right to modify these Terms at any time. Changes will be effective immediately upon posting on this page. Your continued use of our services after any changes constitutes acceptance of the new Terms." hi="हम कभी भी इन शर्तों को बदल सकते हैं। बदलाव इस पेज पर डालते ही तुरंत लागू हो जाएँगे। बदलाव के बाद भी हमारी सेवाओं का इस्तेमाल करते रहने का मतलब है कि आप नई शर्तें मानते हैं।" />
						</p>
						<p className="text-(--color-muted) leading-relaxed">
							<T en="We encourage you to review these Terms periodically to stay informed of any updates." hi="किसी भी बदलाव की जानकारी के लिए समय-समय पर ये शर्तें देखते रहें।" />
						</p>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4"><T en="13. Contact Information" hi="13. संपर्क जानकारी" /></h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							<T en={<>If you have any questions about these Terms & Conditions, please contact us:</>} hi={<>इन नियम और शर्तों के बारे में कोई भी सवाल हो, तो हमसे संपर्क करें:</>} />
						</p>
						<div className="space-y-2 text-(--color-muted) leading-relaxed">
							<p>
								<strong className="text-(--color-darktext)"><T en="Jai Mata Di Enterprises" hi="जय माता दी एंटरप्राइजेज़" /></strong>
							</p>
							<p><T en="Katihar, Bihar (854104), India" hi="कटिहार, बिहार (854104), भारत" /></p>
							<p>
								<T en="Phone:" hi="फ़ोन:" /> <a href="tel:+918789853926" className="text-(--color-primary) hover:text-(--color-secondary) underline underline-offset-2">+91 87898 53926</a>
							</p>
							<p>
								WhatsApp: <a href="https://wa.me/918789853926" target="_blank" rel="noreferrer" className="text-(--color-primary) hover:text-(--color-secondary) underline underline-offset-2">+91 87898 53926</a>
							</p>
							<p>
								GST: <strong className="text-(--color-darktext)">10GZAPK5843L1ZB</strong>
							</p>
							<p>
								<T en="Email:" hi="ईमेल:" /> <a href="/contact" className="text-(--color-primary) hover:text-(--color-secondary) underline underline-offset-2"><T en="Contact Form" hi="संपर्क फ़ॉर्म" /></a>
							</p>
						</div>
					</motion.div>
				</motion.div>

				{/* CTA Section */}
				<motion.div
					variants={item}
					className="mt-12 text-center"
				>
					<div className="card p-8 bg-linear-to-br from-(--color-primary)/10 to-(--color-secondary)/10 border-2 border-(--color-primary)/20">
						<h3 className="text-2xl font-bold text-(--color-darktext) mb-4"><T en="Have Questions?" hi="कोई सवाल है?" /></h3>
						<p className="text-(--color-muted) mb-6 max-w-2xl mx-auto">
							<T en={<>If you have any questions about our terms and conditions or need clarification on any point, please don&apos;t hesitate to contact us.</>} hi={<>अगर हमारे नियम और शर्तों के बारे में कोई सवाल है या किसी बात को समझना है, तो बेझिझक हमसे संपर्क करें।</>} />
						</p>
						<div className="flex flex-wrap justify-center gap-4">
							<Link href="/contact" className="btn btn-primary shadow-glow-hover">
								<T en="Contact Us" hi="हमसे संपर्क करें" />
							</Link>
							<a href="tel:+918789853926" className="btn btn-outline">
								<T en="Call Now" hi="अभी कॉल करें" />
							</a>
						</div>
					</div>
				</motion.div>
			</section>
		</div>
	);
}

