"use client";

import { motion } from "framer-motion";
import Link from "next/link";

export default function PrivacyPage() {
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
							Privacy Policy
						</h1>
						<p className="mt-4 max-w-2xl text-lg text-(--color-muted) leading-relaxed">
							We are committed to protecting your privacy and personal information. This Privacy Policy explains how we collect, use, and safeguard your data.
						</p>
						<p className="mt-2 text-sm text-(--color-muted)">
							Last updated: {new Date().toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })}
						</p>
					</motion.div>
				</div>
			</section>

			{/* Privacy Content */}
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
							Jai Mata Di Enterprises (&quot;we,&quot; &quot;us,&quot; or &quot;our&quot;) is committed to protecting your privacy and ensuring the security of your personal information. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our website and services.
						</p>
						<p className="text-(--color-muted) leading-relaxed">
							By using our website or services, you agree to the collection and use of information in accordance with this Privacy Policy. If you do not agree with our policies and practices, please do not use our services.
						</p>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4">2. Information We Collect</h2>
						
						<h3 className="text-xl font-semibold text-(--color-darktext) mb-3 mt-4">2.1 Personal Information</h3>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							We may collect the following types of personal information:
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li><strong className="text-(--color-darktext)">Contact Information:</strong> Name, email address, phone number, postal address</li>
							<li><strong className="text-(--color-darktext)">Business Information:</strong> Business name, GST number, drug license number, shop address</li>
							<li><strong className="text-(--color-darktext)">Account Information:</strong> Username, password (encrypted), account preferences</li>
							<li><strong className="text-(--color-darktext)">Order Information:</strong> Order history, purchase preferences, payment information</li>
							<li><strong className="text-(--color-darktext)">Communication Data:</strong> Correspondence, inquiries, feedback, and messages</li>
						</ul>

						<h3 className="text-xl font-semibold text-(--color-darktext) mb-3 mt-6">2.2 Automatically Collected Information</h3>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							When you visit our website, we may automatically collect:
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li>IP address and device information</li>
							<li>Browser type and version</li>
							<li>Operating system</li>
							<li>Pages visited and time spent on pages</li>
							<li>Referring website addresses</li>
							<li>Cookies and similar tracking technologies</li>
						</ul>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4">3. How We Use Your Information</h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							We use the information we collect for the following purposes:
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li><strong className="text-(--color-darktext)">Service Delivery:</strong> To process and fulfill your orders, manage your account, and provide customer support</li>
							<li><strong className="text-(--color-darktext)">Communication:</strong> To respond to your inquiries, send order confirmations, updates, and notifications</li>
							<li><strong className="text-(--color-darktext)">Business Operations:</strong> To manage our business, improve our services, and maintain records</li>
							<li><strong className="text-(--color-darktext)">Legal Compliance:</strong> To comply with applicable laws, regulations, and legal processes</li>
							<li><strong className="text-(--color-darktext)">Marketing:</strong> To send you promotional materials, newsletters, and special offers (with your consent)</li>
							<li><strong className="text-(--color-darktext)">Security:</strong> To protect against fraud, unauthorized access, and other security threats</li>
							<li><strong className="text-(--color-darktext)">Analytics:</strong> To analyze website usage, improve user experience, and optimize our services</li>
						</ul>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4">4. How We Share Your Information</h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							We do not sell your personal information to third parties. We may share your information only in the following circumstances:
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li><strong className="text-(--color-darktext)">Service Providers:</strong> With trusted third-party service providers who assist us in operating our business, such as payment processors, shipping companies, and IT service providers (all bound by confidentiality agreements)</li>
							<li><strong className="text-(--color-darktext)">Legal Requirements:</strong> When required by law, regulation, court order, or government request</li>
							<li><strong className="text-(--color-darktext)">Business Transfers:</strong> In connection with a merger, acquisition, or sale of assets (with notice to users)</li>
							<li><strong className="text-(--color-darktext)">Protection of Rights:</strong> To protect our rights, property, or safety, or that of our users or others</li>
							<li><strong className="text-(--color-darktext)">With Your Consent:</strong> When you have given us explicit consent to share your information</li>
						</ul>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4">5. Data Security</h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							We implement appropriate technical and organizational security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. These measures include:
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li>Encryption of sensitive data in transit and at rest</li>
							<li>Secure password storage using industry-standard hashing algorithms</li>
							<li>Regular security audits and vulnerability assessments</li>
							<li>Access controls and authentication mechanisms</li>
							<li>Employee training on data security and privacy</li>
							<li>Secure server infrastructure and data backups</li>
						</ul>
						<p className="text-(--color-muted) leading-relaxed mt-4">
							However, no method of transmission over the Internet or electronic storage is 100% secure. While we strive to use commercially acceptable means to protect your information, we cannot guarantee absolute security.
						</p>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4">6. Cookies and Tracking Technologies</h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							We use cookies and similar tracking technologies to enhance your experience on our website. Cookies are small text files stored on your device that help us:
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li>Remember your preferences and settings</li>
							<li>Analyze website traffic and usage patterns</li>
							<li>Provide personalized content and recommendations</li>
							<li>Improve website functionality and performance</li>
						</ul>
						<p className="text-(--color-muted) leading-relaxed mt-4">
							You can control cookies through your browser settings. However, disabling cookies may affect the functionality of our website.
						</p>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4">7. Your Rights and Choices</h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							You have the following rights regarding your personal information:
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li><strong className="text-(--color-darktext)">Access:</strong> Request access to your personal information</li>
							<li><strong className="text-(--color-darktext)">Correction:</strong> Request correction of inaccurate or incomplete information</li>
							<li><strong className="text-(--color-darktext)">Deletion:</strong> Request deletion of your personal information (subject to legal requirements)</li>
							<li><strong className="text-(--color-darktext)">Objection:</strong> Object to processing of your personal information</li>
							<li><strong className="text-(--color-darktext)">Restriction:</strong> Request restriction of processing</li>
							<li><strong className="text-(--color-darktext)">Portability:</strong> Request transfer of your data to another service provider</li>
							<li><strong className="text-(--color-darktext)">Withdrawal of Consent:</strong> Withdraw consent at any time where processing is based on consent</li>
							<li><strong className="text-(--color-darktext)">Opt-out:</strong> Unsubscribe from marketing communications</li>
						</ul>
						<p className="text-(--color-muted) leading-relaxed mt-4">
							To exercise these rights, please contact us using the contact information provided below.
						</p>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4">8. Data Retention</h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							We retain your personal information only for as long as necessary to:
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li>Fulfill the purposes for which it was collected</li>
							<li>Comply with legal obligations (such as tax and accounting requirements)</li>
							<li>Resolve disputes and enforce agreements</li>
							<li>Maintain business records as required by law</li>
						</ul>
						<p className="text-(--color-muted) leading-relaxed mt-4">
							When personal information is no longer needed, we will securely delete or anonymize it in accordance with our data retention policies.
						</p>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4">9. Third-Party Links</h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							Our website may contain links to third-party websites or services. We are not responsible for the privacy practices or content of these third-party sites. We encourage you to review the privacy policies of any third-party sites you visit.
						</p>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4">10. Children&apos;s Privacy</h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							Our services are intended for business customers only and are not directed to individuals under the age of 18. We do not knowingly collect personal information from children. If we become aware that we have collected information from a child without parental consent, we will take steps to delete that information.
						</p>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4">11. Changes to Privacy Policy</h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							We may update this Privacy Policy from time to time to reflect changes in our practices or for legal, operational, or regulatory reasons. We will notify you of any material changes by:
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li>Posting the updated policy on this page</li>
							<li>Updating the &quot;Last updated&quot; date</li>
							<li>Sending email notifications for significant changes (if applicable)</li>
						</ul>
						<p className="text-(--color-muted) leading-relaxed mt-4">
							We encourage you to review this Privacy Policy periodically to stay informed about how we protect your information.
						</p>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4">12. Compliance with Indian Laws</h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							This Privacy Policy is designed to comply with applicable Indian laws and regulations, including but not limited to:
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li>The Information Technology Act, 2000</li>
							<li>The Information Technology (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011</li>
							<li>Any other applicable data protection laws</li>
						</ul>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4">13. Contact Us</h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							If you have any questions, concerns, or requests regarding this Privacy Policy or our privacy practices, please contact us:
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
								Email: <Link href="/contact" className="text-(--color-primary) hover:text-(--color-secondary) underline underline-offset-2">Contact Form</Link>
							</p>
							<p className="mt-4">
								<strong className="text-(--color-darktext)">Data Protection Officer:</strong><br />
								For privacy-related inquiries, please use the contact information above and mention &quot;Privacy Policy&quot; in your subject line.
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
						<h3 className="text-2xl font-bold text-(--color-darktext) mb-4">Questions About Your Privacy?</h3>
						<p className="text-(--color-muted) mb-6 max-w-2xl mx-auto">
							If you have any questions about how we handle your personal information or wish to exercise your privacy rights, please contact us.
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

