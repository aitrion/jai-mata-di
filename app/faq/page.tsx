"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

interface FAQItem {
	question: string;
	answer: string;
	category: "general" | "orders" | "products" | "shipping" | "payment" | "account";
}

const faqs: FAQItem[] = [
	{
		category: "general",
		question: "What is Jai Mata Di Enterprises?",
		answer: "Jai Mata Di Enterprises is a trusted wholesale medical supplier based in Katihar, Bihar. We purchase medicines directly from pharmaceutical manufacturers and supply them to local medical shops. Founded by Mrs. Rani Kumari, we serve 20+ medical shops with authentic products and reliable service.",
	},
	{
		category: "general",
		question: "Where are you located?",
		answer: "We are located in Katihar, Bihar (854104), India. Our GST number is 10GZAPK5843L1ZB. You can visit us at our office or contact us at +91 87898 53926 for inquiries.",
	},
	{
		category: "general",
		question: "What are your business hours?",
		answer: "Our business hours are Monday to Saturday, 9:00 AM to 7:00 PM. We are closed on Sundays. We typically respond to inquiries within 2 hours during business hours.",
	},
	{
		category: "general",
		question: "Who can place orders with you?",
		answer: "We supply to registered medical shops with valid drug licenses, licensed healthcare institutions (hospitals, clinics), authorized pharmaceutical distributors, and entities with valid GST registration for wholesale purchases.",
	},
	{
		category: "products",
		question: "Are your products genuine?",
		answer: "Yes, we guarantee 100% genuine products sourced directly from verified pharmaceutical manufacturers. We maintain strict quality control and ensure all products have valid expiry dates and proper storage conditions.",
	},
	{
		category: "products",
		question: "What types of products do you supply?",
		answer: "We supply a wide range of pharmaceutical products including antibiotics, analgesics, antacids, antihistamines, vitamins, diabetic care medicines, cardiac care medicines, dermatology products, medical devices, surgical items, and consumables.",
	},
	{
		category: "products",
		question: "How do you ensure product quality?",
		answer: "We source products directly from certified pharmaceutical manufacturers, verify authenticity, check expiry dates, maintain proper storage conditions including cold-chain protocols where required, and conduct regular quality checks on all batches.",
	},
	{
		category: "products",
		question: "Do you have minimum order quantities?",
		answer: "Yes, minimum order quantities apply as specified for each product. Minimum order requirements may vary based on the product and are displayed on each product page. Bulk orders may qualify for special pricing.",
	},
	{
		category: "orders",
		question: "How can I place an order?",
		answer: "You can place orders through multiple channels: Phone (+91 87898 53926), WhatsApp (+91 87898 53926), our website contact form, or in-person at our office in Katihar. Simply provide product details, quantities, and delivery address.",
	},
	{
		category: "orders",
		question: "Can I track my order?",
		answer: "Yes, you can track your order by contacting us directly. We provide order updates via phone or WhatsApp. For registered customers with accounts, order history and tracking information may be available through your account dashboard.",
	},
	{
		category: "orders",
		question: "Can I modify or cancel my order?",
		answer: "Order modifications or cancellations must be requested as soon as possible. Changes may be accommodated if the order has not yet been dispatched. Please contact us immediately at +91 87898 53926 to modify or cancel your order.",
	},
	{
		category: "shipping",
		question: "Do you offer same-day dispatch?",
		answer: "Yes, we offer same-day dispatch on eligible orders placed before our cutoff time. Same-day dispatch is subject to product availability and order value. Please confirm dispatch timing when placing your order.",
	},
	{
		category: "shipping",
		question: "What are your delivery areas?",
		answer: "We primarily deliver within Katihar and surrounding areas in Bihar. Delivery to other locations may be arranged based on order value and quantity. Delivery charges may apply based on location and order value.",
	},
	{
		category: "shipping",
		question: "Is free delivery available?",
		answer: "Free delivery may be available for bulk orders or orders above a certain value, subject to terms and conditions. Delivery charges are typically calculated based on location and order value. Please inquire at the time of order placement.",
	},
	{
		category: "shipping",
		question: "What if I receive damaged or wrong products?",
		answer: "If you receive damaged or wrong products, please contact us within 24 hours of delivery. We will inspect the issue and arrange for replacement or refund as appropriate. Please retain the original packaging and provide photos if possible.",
	},
	{
		category: "payment",
		question: "What payment methods do you accept?",
		answer: "We accept multiple payment methods including: Cash on Delivery (COD) for eligible orders, Bank transfer/NEFT/RTGS, Credit terms (subject to credit approval and established business relationship), and Cheque payment (subject to clearance).",
	},
	{
		category: "payment",
		question: "Are credit terms available?",
		answer: "Yes, credit terms may be available for regular customers with an established business relationship, subject to credit approval. Credit terms and limits are determined based on business history and creditworthiness. Please contact us to discuss credit options.",
	},
	{
		category: "payment",
		question: "Is GST included in prices?",
		answer: "Product prices displayed on our website are typically exclusive of GST unless stated otherwise. GST will be added at the applicable rate during checkout. Final invoice will show GST breakdown including GST rate and amount.",
	},
	{
		category: "payment",
		question: "Do you provide tax invoices?",
		answer: "Yes, we provide proper tax invoices with GST breakdown for all purchases. Invoices include all required details such as GSTIN, HSN codes, itemized billing, and tax calculations. Tax invoices are essential for your accounting and tax purposes.",
	},
	{
		category: "account",
		question: "Do I need an account to place orders?",
		answer: "While you can place orders without an account, creating an account provides benefits such as order history, faster checkout, account-specific pricing, order tracking, and access to special offers. Registration is free and quick.",
	},
	{
		category: "account",
		question: "How do I create an account?",
		answer: "You can create an account by visiting our Account page. You'll need to provide your business details including shop name, owner name, contact information, GST number (if applicable), and drug license number. Email verification via OTP is required.",
	},
	{
		category: "account",
		question: "I forgot my password. How can I reset it?",
		answer: "You can reset your password using the 'Forgot Password' option on the Account page. Enter your registered email address, and we'll send you a password reset link. Follow the instructions in the email to create a new password.",
	},
	{
		category: "account",
		question: "Can I update my account information?",
		answer: "Yes, you can update your account information through your account dashboard. If you need to make changes to critical information like business name or GST number, please contact us for verification and assistance.",
	},
];

const categories = [
	{ id: "all", label: "All Questions" },
	{ id: "general", label: "General" },
	{ id: "products", label: "Products" },
	{ id: "orders", label: "Orders" },
	{ id: "shipping", label: "Shipping & Delivery" },
	{ id: "payment", label: "Payment" },
	{ id: "account", label: "Account" },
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
							Frequently Asked Questions
						</h1>
						<p className="mt-4 max-w-2xl text-lg text-(--color-muted) leading-relaxed">
							Find answers to common questions about our products, services, orders, shipping, payments, and more.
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
								{category.label}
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
										{faq.question}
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
													{faq.answer}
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
						<h3 className="text-2xl font-bold text-(--color-darktext) mb-4">Still Have Questions?</h3>
						<p className="text-(--color-muted) mb-6 max-w-2xl mx-auto">
							Can&apos;t find the answer you&apos;re looking for? Our team is here to help. Contact us and we&apos;ll respond within 2 hours.
						</p>
						<div className="flex flex-wrap justify-center gap-4">
							<Link href="/contact" className="btn btn-primary shadow-glow-hover">
								Contact Us
							</Link>
							<a href="tel:+918789853926" className="btn btn-outline">
								Call +91 87898 53926
							</a>
							<a
								href="https://wa.me/918789853926"
								target="_blank"
								rel="noreferrer"
								className="btn btn-ghost"
							>
								WhatsApp Us
							</a>
						</div>
					</div>
				</motion.div>
			</section>
		</div>
	);
}

