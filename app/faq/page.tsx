"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { T } from "@/components/i18n/T";

interface FAQItem {
	question: string;
	questionHi: string;
	answer: string;
	answerHi: string;
	category: "general" | "orders" | "products" | "shipping" | "payment" | "account";
}

const faqs: FAQItem[] = [
	{
		category: "general",
		question: "What is Jai Mata Di Enterprises?",
		questionHi: "जय माता दी एंटरप्राइजेज़ क्या है?",
		answer: "Jai Mata Di Enterprises is a trusted wholesale medical supplier based in Katihar, Bihar. We purchase medicines directly from pharmaceutical manufacturers and supply them to local medical shops. Founded by Mrs. Rani Kumari, we serve 20+ medical shops with authentic products and reliable service.",
		answerHi: "जय माता दी एंटरप्राइजेज़ कटिहार, बिहार का एक भरोसेमंद थोक मेडिकल सप्लायर है। हम दवाइयाँ सीधे दवा कंपनियों से खरीदते हैं और लोकल मेडिकल दुकानों को सप्लाई करते हैं। श्रीमती रानी कुमारी द्वारा शुरू किया गया यह बिज़नेस 20+ मेडिकल दुकानों को असली उत्पाद और भरोसेमंद सेवा देता है।",
	},
	{
		category: "general",
		question: "Where are you located?",
		questionHi: "आप कहाँ पर हैं?",
		answer: "We are located in Katihar, Bihar (854104), India. Our GST number is 10GZAPK5843L1ZB. You can visit us at our office or contact us at +91 87898 53926 for inquiries.",
		answerHi: "हम कटिहार, बिहार (854104), भारत में हैं। हमारा GST नंबर 10GZAPK5843L1ZB है। आप हमारे ऑफ़िस आ सकते हैं या किसी भी जानकारी के लिए +91 87898 53926 पर संपर्क कर सकते हैं।",
	},
	{
		category: "general",
		question: "What are your business hours?",
		questionHi: "आपके काम का समय क्या है?",
		answer: "Our business hours are Monday to Saturday, 9:00 AM to 7:00 PM. We are closed on Sundays. We typically respond to inquiries within 2 hours during business hours.",
		answerHi: "हमारे काम का समय सोमवार से शनिवार, सुबह 9:00 से शाम 7:00 बजे तक है। रविवार को हम बंद रहते हैं। काम के समय में हम आमतौर पर 2 घंटे के अंदर जवाब देते हैं।",
	},
	{
		category: "general",
		question: "Who can place orders with you?",
		questionHi: "आपसे कौन ऑर्डर कर सकता है?",
		answer: "We supply to registered medical shops with valid drug licenses, licensed healthcare institutions (hospitals, clinics), authorized pharmaceutical distributors, and entities with valid GST registration for wholesale purchases.",
		answerHi: "हम वैध ड्रग लाइसेंस वाली रजिस्टर्ड मेडिकल दुकानों, लाइसेंस वाले अस्पताल और क्लिनिक, अधिकृत दवा डिस्ट्रीब्यूटर, और थोक खरीद के लिए वैध GST रजिस्ट्रेशन वाले कारोबारों को सप्लाई करते हैं।",
	},
	{
		category: "products",
		question: "Are your products genuine?",
		questionHi: "क्या आपके उत्पाद असली हैं?",
		answer: "Yes, we guarantee 100% genuine products sourced directly from verified pharmaceutical manufacturers. We maintain strict quality control and ensure all products have valid expiry dates and proper storage conditions.",
		answerHi: "हाँ, हम 100% असली उत्पादों की गारंटी देते हैं, जो सीधे जाँची-परखी दवा कंपनियों से आते हैं। हम क्वालिटी पर कड़ी नज़र रखते हैं और ध्यान रखते हैं कि सभी उत्पादों की एक्सपायरी डेट सही हो और उन्हें ठीक से रखा जाए।",
	},
	{
		category: "products",
		question: "What types of products do you supply?",
		questionHi: "आप किस तरह के उत्पाद सप्लाई करते हैं?",
		answer: "We supply a wide range of pharmaceutical products including antibiotics, analgesics, antacids, antihistamines, vitamins, diabetic care medicines, cardiac care medicines, dermatology products, medical devices, surgical items, and consumables.",
		answerHi: "हम कई तरह के दवा उत्पाद सप्लाई करते हैं, जैसे एंटीबायोटिक, दर्द की दवाइयाँ, एंटासिड, एंटीहिस्टामिन, विटामिन, डायबिटीज़ की दवाइयाँ, दिल की दवाइयाँ, स्किन (डर्मेटोलॉजी) उत्पाद, मेडिकल डिवाइस, सर्जिकल सामान और कंज़्यूमेबल्स।",
	},
	{
		category: "products",
		question: "How do you ensure product quality?",
		questionHi: "आप उत्पादों की क्वालिटी कैसे पक्की करते हैं?",
		answer: "We source products directly from certified pharmaceutical manufacturers, verify authenticity, check expiry dates, maintain proper storage conditions including cold-chain protocols where required, and conduct regular quality checks on all batches.",
		answerHi: "हम उत्पाद सीधे सर्टिफ़ाइड दवा कंपनियों से लेते हैं, उनकी असलियत जाँचते हैं, एक्सपायरी डेट चेक करते हैं, उन्हें सही तरीके से रखते हैं (ज़रूरत हो तो कोल्ड-चेन के नियमों के साथ), और हर बैच की नियमित क्वालिटी जाँच करते हैं।",
	},
	{
		category: "products",
		question: "Do you have minimum order quantities?",
		questionHi: "क्या कम से कम ऑर्डर मात्रा तय है?",
		answer: "Yes, minimum order quantities apply as specified for each product. Minimum order requirements may vary based on the product and are displayed on each product page. Bulk orders may qualify for special pricing.",
		answerHi: "हाँ, हर उत्पाद के लिए तय कम से कम ऑर्डर मात्रा लागू होती है। यह उत्पाद के हिसाब से अलग हो सकती है और हर उत्पाद के पेज पर दिखाई जाती है। बल्क ऑर्डर पर ख़ास कीमत मिल सकती है।",
	},
	{
		category: "orders",
		question: "How can I place an order?",
		questionHi: "मैं ऑर्डर कैसे करूँ?",
		answer: "You can place orders through multiple channels: Phone (+91 87898 53926), WhatsApp (+91 87898 53926), our website contact form, or in-person at our office in Katihar. Simply provide product details, quantities, and delivery address.",
		answerHi: "आप कई तरीकों से ऑर्डर कर सकते हैं: फ़ोन (+91 87898 53926), WhatsApp (+91 87898 53926), हमारी वेबसाइट का संपर्क फ़ॉर्म, या कटिहार में हमारे ऑफ़िस आकर। बस उत्पाद की जानकारी, मात्रा और डिलीवरी का पता बता दें।",
	},
	{
		category: "orders",
		question: "Can I track my order?",
		questionHi: "क्या मैं अपना ऑर्डर ट्रैक कर सकता हूँ?",
		answer: "Yes, you can track your order by contacting us directly. We provide order updates via phone or WhatsApp. For registered customers with accounts, order history and tracking information may be available through your account dashboard.",
		answerHi: "हाँ, आप हमसे सीधे संपर्क करके अपना ऑर्डर ट्रैक कर सकते हैं। हम फ़ोन या WhatsApp पर ऑर्डर की जानकारी देते हैं। जिन ग्राहकों का अकाउंट है, उन्हें अपने अकाउंट डैशबोर्ड में ऑर्डर हिस्ट्री और ट्रैकिंग की जानकारी भी मिल सकती है।",
	},
	{
		category: "orders",
		question: "Can I modify or cancel my order?",
		questionHi: "क्या मैं अपना ऑर्डर बदल या रद्द कर सकता हूँ?",
		answer: "Order modifications or cancellations must be requested as soon as possible. Changes may be accommodated if the order has not yet been dispatched. Please contact us immediately at +91 87898 53926 to modify or cancel your order.",
		answerHi: "ऑर्डर बदलने या रद्द करने के लिए जितनी जल्दी हो सके बताएँ। अगर ऑर्डर अभी भेजा नहीं गया है, तो बदलाव हो सकता है। ऑर्डर बदलने या रद्द करने के लिए तुरंत +91 87898 53926 पर संपर्क करें।",
	},
	{
		category: "shipping",
		question: "Do you offer same-day dispatch?",
		questionHi: "क्या आप उसी दिन माल भेजते हैं?",
		answer: "Yes, we offer same-day dispatch on eligible orders placed before our cutoff time. Same-day dispatch is subject to product availability and order value. Please confirm dispatch timing when placing your order.",
		answerHi: "हाँ, तय समय (कटऑफ़) से पहले दिए गए योग्य ऑर्डर उसी दिन भेजे जाते हैं। यह उत्पाद की उपलब्धता और ऑर्डर की रकम पर निर्भर करता है। ऑर्डर देते समय भेजने का समय ज़रूर पक्का कर लें।",
	},
	{
		category: "shipping",
		question: "What are your delivery areas?",
		questionHi: "आप कहाँ-कहाँ डिलीवरी करते हैं?",
		answer: "We primarily deliver within Katihar and surrounding areas in Bihar. Delivery to other locations may be arranged based on order value and quantity. Delivery charges may apply based on location and order value.",
		answerHi: "हम मुख्य रूप से कटिहार और बिहार के आसपास के इलाकों में डिलीवरी करते हैं। ऑर्डर की रकम और मात्रा के हिसाब से दूसरी जगहों पर भी डिलीवरी का इंतज़ाम हो सकता है। जगह और ऑर्डर की रकम के हिसाब से डिलीवरी चार्ज लग सकता है।",
	},
	{
		category: "shipping",
		question: "Is free delivery available?",
		questionHi: "क्या फ़्री डिलीवरी मिलती है?",
		answer: "Free delivery may be available for bulk orders or orders above a certain value, subject to terms and conditions. Delivery charges are typically calculated based on location and order value. Please inquire at the time of order placement.",
		answerHi: "बल्क ऑर्डर या एक तय रकम से ज़्यादा के ऑर्डर पर, शर्तों के साथ, फ़्री डिलीवरी मिल सकती है। डिलीवरी चार्ज आमतौर पर जगह और ऑर्डर की रकम के हिसाब से लगता है। ऑर्डर देते समय पूछ लें।",
	},
	{
		category: "shipping",
		question: "What if I receive damaged or wrong products?",
		questionHi: "अगर टूटा-फूटा या गलत सामान मिले तो?",
		answer: "If you receive damaged or wrong products, please contact us within 24 hours of delivery. We will inspect the issue and arrange for replacement or refund as appropriate. Please retain the original packaging and provide photos if possible.",
		answerHi: "अगर आपको टूटा-फूटा या गलत सामान मिलता है, तो डिलीवरी के 24 घंटे के अंदर हमसे संपर्क करें। हम मामले की जाँच करेंगे और ज़रूरत के हिसाब से सामान बदलेंगे या पैसे वापस करेंगे। कृपया असली पैकिंग संभालकर रखें और हो सके तो फ़ोटो भेजें।",
	},
	{
		category: "payment",
		question: "What payment methods do you accept?",
		questionHi: "आप किन तरीकों से भुगतान लेते हैं?",
		answer: "We accept multiple payment methods including: Cash on Delivery (COD) for eligible orders, Bank transfer/NEFT/RTGS, Credit terms (subject to credit approval and established business relationship), and Cheque payment (subject to clearance).",
		answerHi: "हम कई तरीकों से भुगतान लेते हैं: योग्य ऑर्डर पर कैश ऑन डिलीवरी (COD), बैंक ट्रांसफ़र/NEFT/RTGS, उधार (क्रेडिट मंज़ूरी और पुराने कारोबारी रिश्ते पर निर्भर), और चेक (चेक क्लियर होने पर)।",
	},
	{
		category: "payment",
		question: "Are credit terms available?",
		questionHi: "क्या उधार (क्रेडिट) की सुविधा है?",
		answer: "Yes, credit terms may be available for regular customers with an established business relationship, subject to credit approval. Credit terms and limits are determined based on business history and creditworthiness. Please contact us to discuss credit options.",
		answerHi: "हाँ, जिन नियमित ग्राहकों से हमारा पुराना कारोबारी रिश्ता है, उन्हें क्रेडिट मंज़ूरी के बाद उधार की सुविधा मिल सकती है। उधार की शर्तें और लिमिट आपके कारोबार के रिकॉर्ड और भुगतान की साख के हिसाब से तय होती हैं। उधार के बारे में बात करने के लिए हमसे संपर्क करें।",
	},
	{
		category: "payment",
		question: "Is GST included in prices?",
		questionHi: "क्या कीमतों में GST शामिल है?",
		answer: "Product prices displayed on our website are typically exclusive of GST unless stated otherwise. GST will be added at the applicable rate during checkout. Final invoice will show GST breakdown including GST rate and amount.",
		answerHi: "वेबसाइट पर दिखाई गई कीमतों में आमतौर पर GST शामिल नहीं होता, जब तक अलग से न लिखा हो। चेकआउट के समय लागू दर से GST जोड़ा जाएगा। फ़ाइनल बिल में GST की दर और रकम अलग से दिखाई जाएगी।",
	},
	{
		category: "payment",
		question: "Do you provide tax invoices?",
		questionHi: "क्या आप टैक्स इनवॉइस देते हैं?",
		answer: "Yes, we provide proper tax invoices with GST breakdown for all purchases. Invoices include all required details such as GSTIN, HSN codes, itemized billing, and tax calculations. Tax invoices are essential for your accounting and tax purposes.",
		answerHi: "हाँ, हर खरीद पर हम GST की पूरी जानकारी के साथ सही टैक्स इनवॉइस देते हैं। इनवॉइस में GSTIN, HSN कोड, हर आइटम का अलग हिसाब और टैक्स की गणना जैसी सभी ज़रूरी जानकारी होती है। टैक्स इनवॉइस आपके हिसाब-किताब और टैक्स के लिए ज़रूरी है।",
	},
	{
		category: "account",
		question: "Do I need an account to place orders?",
		questionHi: "क्या ऑर्डर करने के लिए अकाउंट ज़रूरी है?",
		answer: "While you can place orders without an account, creating an account provides benefits such as order history, faster checkout, account-specific pricing, order tracking, and access to special offers. Registration is free and quick.",
		answerHi: "आप बिना अकाउंट के भी ऑर्डर कर सकते हैं, लेकिन अकाउंट बनाने से कई फ़ायदे मिलते हैं, जैसे ऑर्डर हिस्ट्री, जल्दी चेकआउट, आपके अकाउंट के हिसाब से कीमतें, ऑर्डर ट्रैकिंग और ख़ास ऑफ़र। रजिस्टर करना मुफ़्त और आसान है।",
	},
	{
		category: "account",
		question: "How do I create an account?",
		questionHi: "अकाउंट कैसे बनाएँ?",
		answer: "You can create an account by visiting our Account page. You'll need to provide your business details including shop name, owner name, contact information, GST number (if applicable), and drug license number. Email verification via OTP is required.",
		answerHi: "आप हमारे अकाउंट पेज पर जाकर अकाउंट बना सकते हैं। इसके लिए आपको अपने बिज़नेस की जानकारी देनी होगी, जैसे दुकान का नाम, मालिक का नाम, संपर्क जानकारी, GST नंबर (अगर है) और ड्रग लाइसेंस नंबर। ईमेल को OTP से वेरिफ़ाई करना ज़रूरी है।",
	},
	{
		category: "account",
		question: "I forgot my password. How can I reset it?",
		questionHi: "पासवर्ड भूल गए? नया कैसे बनाएँ?",
		answer: "You can reset your password using the 'Forgot Password' option on the Account page. Enter your registered email address, and we'll send you a password reset link. Follow the instructions in the email to create a new password.",
		answerHi: "अकाउंट पेज पर 'Forgot Password' (पासवर्ड भूल गए) विकल्प से आप अपना पासवर्ड रीसेट कर सकते हैं। अपना रजिस्टर्ड ईमेल डालें, हम आपको पासवर्ड रीसेट करने का लिंक भेजेंगे। ईमेल में दिए गए निर्देशों के हिसाब से नया पासवर्ड बनाएँ।",
	},
	{
		category: "account",
		question: "Can I update my account information?",
		questionHi: "क्या मैं अपने अकाउंट की जानकारी बदल सकता हूँ?",
		answer: "Yes, you can update your account information through your account dashboard. If you need to make changes to critical information like business name or GST number, please contact us for verification and assistance.",
		answerHi: "हाँ, आप अपने अकाउंट डैशबोर्ड से अपनी जानकारी बदल सकते हैं। अगर बिज़नेस का नाम या GST नंबर जैसी ज़रूरी जानकारी बदलनी है, तो जाँच और मदद के लिए हमसे संपर्क करें।",
	},
];

const categories = [
	{ id: "all", label: "All Questions", labelHi: "सभी सवाल" },
	{ id: "general", label: "General", labelHi: "सामान्य" },
	{ id: "products", label: "Products", labelHi: "उत्पाद" },
	{ id: "orders", label: "Orders", labelHi: "ऑर्डर" },
	{ id: "shipping", label: "Shipping & Delivery", labelHi: "शिपिंग और डिलीवरी" },
	{ id: "payment", label: "Payment", labelHi: "भुगतान" },
	{ id: "account", label: "Account", labelHi: "अकाउंट" },
];

export default function FAQPage() {
	const [selectedCategory, setSelectedCategory] = useState<string>("all");
	const [openIndex, setOpenIndex] = useState<number | null>(null);

	const filteredFAQs = selectedCategory === "all" 
		? faqs 
		: faqs.filter(faq => faq.category === selectedCategory);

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
							<T en="Frequently Asked Questions" hi="अक्सर पूछे जाने वाले सवाल" />
						</h1>
						<p className="mt-4 max-w-2xl text-lg text-(--color-muted) leading-relaxed">
							<T en="Find answers to common questions about our products, services, orders, shipping, payments, and more." hi="हमारे उत्पाद, सेवाओं, ऑर्डर, शिपिंग, भुगतान और दूसरी बातों से जुड़े आम सवालों के जवाब यहाँ पाएँ।" />
						</p>
					</motion.div>
				</div>
			</section>

			{/* FAQ Content */}
			<section className="max-w-wrap container-px py-12 sm:py-16">
				{/* Category Filter */}
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.4 }}
					className="mb-8"
				>
					<div className="flex flex-wrap gap-3 justify-center">
						{categories.map((category) => (
							<button
								key={category.id}
								onClick={() => {
									setSelectedCategory(category.id);
									setOpenIndex(null);
								}}
								className={`px-4 py-2 rounded-lg font-semibold text-sm sm:text-base transition-all ${
									selectedCategory === category.id
										? "bg-linear-to-r from-(--color-primary) to-(--color-secondary) text-white shadow-lg"
										: "bg-white text-(--color-darktext) border-2 border-(--border-light) hover:border-(--color-primary) hover:shadow-md"
								}`}
							>
								<T en={category.label} hi={category.labelHi} />
							</button>
						))}
					</div>
				</motion.div>

				{/* FAQ List */}
				<div className="max-w-4xl mx-auto space-y-4">
					{filteredFAQs.map((faq, index) => (
						<motion.div
							key={index}
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ duration: 0.4, delay: index * 0.05 }}
						>
							<div className="card overflow-hidden">
								<button
									onClick={() => setOpenIndex(openIndex === index ? null : index)}
									className="w-full px-6 py-5 sm:px-8 sm:py-6 flex items-center justify-between text-left hover:bg-(--surface-2) transition-colors"
									aria-expanded={openIndex === index}
								>
									<h3 className="text-lg sm:text-xl font-bold text-(--color-darktext) pr-4 flex-1">
										<T en={faq.question} hi={faq.questionHi} />
									</h3>
									<motion.div
										animate={{ rotate: openIndex === index ? 180 : 0 }}
										transition={{ duration: 0.3 }}
										className="shrink-0"
									>
										<svg
											className="w-6 h-6 text-(--color-primary)"
											fill="none"
											stroke="currentColor"
											viewBox="0 0 24 24"
										>
											<path
												strokeLinecap="round"
												strokeLinejoin="round"
												strokeWidth={2}
												d="M19 9l-7 7-7-7"
											/>
										</svg>
									</motion.div>
								</button>
								<AnimatePresence>
									{openIndex === index && (
										<motion.div
											initial={{ height: 0, opacity: 0 }}
											animate={{ height: "auto", opacity: 1 }}
											exit={{ height: 0, opacity: 0 }}
											transition={{ duration: 0.3 }}
											className="overflow-hidden"
										>
											<div className="px-6 sm:px-8 pb-5 sm:pb-6 pt-2">
												<p className="text-(--color-muted) leading-relaxed">
													<T en={faq.answer} hi={faq.answerHi} />
												</p>
											</div>
										</motion.div>
									)}
								</AnimatePresence>
							</div>
						</motion.div>
					))}
				</div>

				{/* CTA Section */}
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.6, delay: 0.3 }}
					className="mt-12 text-center"
				>
					<div className="card p-8 bg-linear-to-br from-(--color-primary)/10 to-(--color-secondary)/10 border-2 border-(--color-primary)/20">
						<h3 className="text-2xl font-bold text-(--color-darktext) mb-4"><T en="Still Have Questions?" hi="अब भी कोई सवाल है?" /></h3>
						<p className="text-(--color-muted) mb-6 max-w-2xl mx-auto">
							<T en={<>Can&apos;t find the answer you&apos;re looking for? Our team is here to help. Contact us and we&apos;ll respond within 2 hours.</>} hi={<>जो जवाब आप ढूँढ रहे हैं, वह नहीं मिला? हमारी टीम आपकी मदद के लिए है। हमसे संपर्क करें, हम 2 घंटे के अंदर जवाब देंगे।</>} />
						</p>
						<div className="flex flex-wrap justify-center gap-4">
							<Link href="/contact" className="btn btn-primary shadow-glow-hover">
								<T en="Contact Us" hi="हमसे संपर्क करें" />
							</Link>
							<a href="tel:+918789853926" className="btn btn-outline">
								<T en="Call +91 87898 53926" hi="कॉल करें +91 87898 53926" />
							</a>
							<a
								href="https://wa.me/918789853926"
								target="_blank"
								rel="noreferrer"
								className="btn btn-ghost"
							>
								<T en="WhatsApp Us" hi="WhatsApp करें" />
							</a>
						</div>
					</div>
				</motion.div>
			</section>
		</div>
	);
}

