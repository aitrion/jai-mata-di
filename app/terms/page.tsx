"use client";

import { motion } from "framer-motion";
import Link from "next/link";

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
							Terms & Conditions
						</h1>
						<p className="mt-4 max-w-2xl text-lg text-(--color-muted) leading-relaxed">
							Please read these terms and conditions carefully before using our services or placing an order with Jai Mata Di Enterprises.
						</p>
						<p className="mt-2 text-sm text-(--color-muted)">
							Last updated: {new Date().toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })}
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
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4">1. Introduction</h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							Welcome to Jai Mata Di Enterprises. These Terms and Conditions (&quot;Terms&quot;) govern your use of our website and services. By accessing or using our services, you agree to be bound by these Terms.
						</p>
						<p className="text-(--color-muted) leading-relaxed">
							Jai Mata Di Enterprises is a wholesale medical supplier located in Katihar, Bihar (854104), operating under GST number 10GZAPK5843L1ZB. We supply genuine pharmaceutical products directly from manufacturers to registered medical shops and healthcare institutions.
						</p>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4">2. Eligibility</h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							Our services are available only to:
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li>Registered medical shops with valid drug licenses</li>
							<li>Licensed healthcare institutions (hospitals, clinics)</li>
							<li>Authorized pharmaceutical distributors</li>
							<li>Entities with valid GST registration (for wholesale purchases)</li>
						</ul>
						<p className="text-(--color-muted) leading-relaxed mt-4">
							By using our services, you represent and warrant that you meet these eligibility requirements and have the legal capacity to enter into binding contracts.
						</p>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4">3. Product Information</h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							We strive to provide accurate product information, including:
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li>Product names, brands, and manufacturers</li>
							<li>Pack sizes and specifications</li>
							<li>Wholesale prices and MRP</li>
							<li>Stock availability</li>
							<li>HSN codes and GST information</li>
						</ul>
						<p className="text-(--color-muted) leading-relaxed mt-4">
							However, product information may be subject to change without notice. We reserve the right to correct any errors, inaccuracies, or omissions. Prices and availability are subject to change at any time.
						</p>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4">4. Orders and Payments</h2>
						<h3 className="text-xl font-semibold text-(--color-darktext) mb-3 mt-4">4.1 Order Process</h3>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							Orders can be placed through:
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li>Phone: +91 87898 53926</li>
							<li>WhatsApp: +91 87898 53926</li>
							<li>Contact form on our website</li>
							<li>In-person at our office in Katihar, Bihar</li>
						</ul>

						<h3 className="text-xl font-semibold text-(--color-darktext) mb-3 mt-6">4.2 Pricing</h3>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							All prices are displayed in Indian Rupees (₹) and are exclusive of GST unless stated otherwise. Wholesale prices are subject to:
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li>Minimum order quantities as specified</li>
							<li>Order volume and business relationship</li>
							<li>Current market rates and manufacturer pricing</li>
						</ul>

						<h3 className="text-xl font-semibold text-(--color-darktext) mb-3 mt-6">4.3 Payment Terms</h3>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							Payment can be made through:
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li>Cash on delivery (COD) for eligible orders</li>
							<li>Bank transfer/NEFT/RTGS</li>
							<li>Credit terms (subject to credit approval and established business relationship)</li>
							<li>Cheque payment (subject to clearance)</li>
						</ul>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4">5. Delivery and Shipping</h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							We aim to dispatch eligible orders on the same day or within 1-2 business days. Delivery terms include:
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li>Delivery locations primarily within Katihar and surrounding areas</li>
							<li>Delivery charges may apply based on location and order value</li>
							<li>Free delivery may be available for bulk orders (terms and conditions apply)</li>
							<li>Delivery timelines are estimates and may vary due to external factors</li>
							<li>Customer is responsible for providing accurate delivery address</li>
						</ul>
						<p className="text-(--color-muted) leading-relaxed mt-4">
							We are not liable for delays caused by factors beyond our control, including but not limited to weather conditions, transportation issues, or government regulations.
						</p>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4">6. Product Quality and Authenticity</h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							We guarantee:
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li>100% genuine products sourced directly from verified pharmaceutical manufacturers</li>
							<li>Products with valid expiry dates and proper storage conditions</li>
							<li>Compliance with all applicable regulations and standards</li>
							<li>Proper handling of temperature-sensitive products (cold chain maintenance)</li>
						</ul>
						<p className="text-(--color-muted) leading-relaxed mt-4">
							Customers must inspect products upon delivery and report any discrepancies, damages, or quality issues within 24 hours of receipt.
						</p>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4">7. Returns and Refunds</h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							Returns are accepted only under the following circumstances:
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li>Damaged or defective products received</li>
							<li>Wrong products delivered (our error)</li>
							<li>Products with manufacturing defects</li>
							<li>Expired products delivered (subject to verification)</li>
						</ul>
						<p className="text-(--color-muted) leading-relaxed mt-4">
							Returns must be initiated within 24 hours of delivery. All returns are subject to inspection and approval. Refunds will be processed through the original payment method within 7-10 business days after approval.
						</p>
						<p className="text-(--color-muted) leading-relaxed mt-4 font-semibold">
							Note: Returns are not accepted for:
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4 mt-2">
							<li>Products that have been opened or used</li>
							<li>Special order items or customized products</li>
							<li>Products returned after the specified time period</li>
						</ul>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4">8. Limitation of Liability</h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							To the maximum extent permitted by law:
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li>We are not liable for any indirect, incidental, or consequential damages arising from the use of our products or services</li>
							<li>Our total liability shall not exceed the value of the specific order in question</li>
							<li>We are not responsible for misuse of products or failure to follow manufacturer instructions</li>
							<li>We are not liable for delays or failures due to circumstances beyond our reasonable control</li>
						</ul>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4">9. Intellectual Property</h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							All content on this website, including but not limited to text, graphics, logos, images, and software, is the property of Jai Mata Di Enterprises or its content suppliers and is protected by Indian and international copyright laws.
						</p>
						<p className="text-(--color-muted) leading-relaxed">
							You may not reproduce, distribute, modify, or create derivative works from any content without our express written permission.
						</p>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4">10. Privacy</h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							Your use of our services is also governed by our Privacy Policy. Please review our{" "}
							<Link href="/privacy" className="text-(--color-primary) hover:text-(--color-secondary) underline underline-offset-2 font-semibold">
								Privacy Policy
							</Link>{" "}
							to understand how we collect, use, and protect your personal information.
						</p>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4">11. Governing Law and Jurisdiction</h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							These Terms shall be governed by and construed in accordance with the laws of India. Any disputes arising out of or in connection with these Terms shall be subject to the exclusive jurisdiction of the courts in Katihar, Bihar, India.
						</p>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4">12. Changes to Terms</h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							We reserve the right to modify these Terms at any time. Changes will be effective immediately upon posting on this page. Your continued use of our services after any changes constitutes acceptance of the new Terms.
						</p>
						<p className="text-(--color-muted) leading-relaxed">
							We encourage you to review these Terms periodically to stay informed of any updates.
						</p>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4">13. Contact Information</h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							If you have any questions about these Terms & Conditions, please contact us:
						</p>
						<div className="space-y-2 text-(--color-muted) leading-relaxed">
							<p>
								<strong className="text-(--color-darktext)">Jai Mata Di Enterprises</strong>
							</p>
							<p>Katihar, Bihar (854104), India</p>
							<p>
								Phone: <a href="tel:+918789853926" className="text-(--color-primary) hover:text-(--color-secondary) underline underline-offset-2">+91 87898 53926</a>
							</p>
							<p>
								WhatsApp: <a href="https://wa.me/918789853926" target="_blank" rel="noreferrer" className="text-(--color-primary) hover:text-(--color-secondary) underline underline-offset-2">+91 87898 53926</a>
							</p>
							<p>
								GST: <strong className="text-(--color-darktext)">10GZAPK5843L1ZB</strong>
							</p>
							<p>
								Email: <a href="/contact" className="text-(--color-primary) hover:text-(--color-secondary) underline underline-offset-2">Contact Form</a>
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
						<h3 className="text-2xl font-bold text-(--color-darktext) mb-4">Have Questions?</h3>
						<p className="text-(--color-muted) mb-6 max-w-2xl mx-auto">
							If you have any questions about our terms and conditions or need clarification on any point, please don&apos;t hesitate to contact us.
						</p>
						<div className="flex flex-wrap justify-center gap-4">
							<Link href="/contact" className="btn btn-primary shadow-glow-hover">
								Contact Us
							</Link>
							<a href="tel:+918789853926" className="btn btn-outline">
								Call Now
							</a>
						</div>
					</div>
				</motion.div>
			</section>
		</div>
	);
}

