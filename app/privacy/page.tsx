"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { T } from "@/components/i18n/T";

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
							<T en="Privacy Policy" hi="प्राइवेसी पॉलिसी" />
						</h1>
						<p className="mt-4 max-w-2xl text-lg text-(--color-muted) leading-relaxed">
							<T en="We are committed to protecting your privacy and personal information. This Privacy Policy explains how we collect, use, and safeguard your data." hi="आपकी प्राइवेसी और निजी जानकारी को सुरक्षित रखना हमारी ज़िम्मेदारी है। यह प्राइवेसी पॉलिसी बताती है कि हम आपकी जानकारी कैसे लेते हैं, इस्तेमाल करते हैं और सुरक्षित रखते हैं।" />
						</p>
						<p className="mt-2 text-sm text-(--color-muted)">
							<T en="Last updated:" hi="पिछला अपडेट:" />{" "}{new Date().toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })}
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
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4"><T en="1. Introduction" hi="1. परिचय" /></h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							<T en={<>Jai Mata Di Enterprises (&quot;we,&quot; &quot;us,&quot; or &quot;our&quot;) is committed to protecting your privacy and ensuring the security of your personal information. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our website and services.</>} hi={<>जय माता दी एंटरप्राइजेज़ (&quot;हम&quot; या &quot;हमारा&quot;) आपकी प्राइवेसी और निजी जानकारी की सुरक्षा का पूरा ध्यान रखता है। यह प्राइवेसी पॉलिसी बताती है कि जब आप हमारी वेबसाइट और सेवाओं का इस्तेमाल करते हैं, तो हम आपकी जानकारी कैसे लेते हैं, इस्तेमाल करते हैं, किसे बताते हैं और कैसे सुरक्षित रखते हैं।</>} />
						</p>
						<p className="text-(--color-muted) leading-relaxed">
							<T en="By using our website or services, you agree to the collection and use of information in accordance with this Privacy Policy. If you do not agree with our policies and practices, please do not use our services." hi="हमारी वेबसाइट या सेवाओं का इस्तेमाल करके आप सहमत होते हैं कि इस प्राइवेसी पॉलिसी के अनुसार जानकारी ली और इस्तेमाल की जाए। अगर आप हमारी नीतियों और तरीकों से सहमत नहीं हैं, तो कृपया हमारी सेवाओं का इस्तेमाल न करें।" />
						</p>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4"><T en="2. Information We Collect" hi="2. हम कौन-सी जानकारी लेते हैं" /></h2>
						
						<h3 className="text-xl font-semibold text-(--color-darktext) mb-3 mt-4"><T en="2.1 Personal Information" hi="2.1 निजी जानकारी" /></h3>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							<T en="We may collect the following types of personal information:" hi="हम ये निजी जानकारियाँ ले सकते हैं:" />
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li><T en={<><strong className="text-(--color-darktext)">Contact Information:</strong> Name, email address, phone number, postal address</>} hi={<><strong className="text-(--color-darktext)">संपर्क जानकारी:</strong> नाम, ईमेल पता, फ़ोन नंबर, डाक का पता</>} /></li>
							<li><T en={<><strong className="text-(--color-darktext)">Business Information:</strong> Business name, GST number, drug license number, shop address</>} hi={<><strong className="text-(--color-darktext)">बिज़नेस की जानकारी:</strong> बिज़नेस का नाम, GST नंबर, ड्रग लाइसेंस नंबर, दुकान का पता</>} /></li>
							<li><T en={<><strong className="text-(--color-darktext)">Account Information:</strong> Username, password (encrypted), account preferences</>} hi={<><strong className="text-(--color-darktext)">अकाउंट की जानकारी:</strong> यूज़रनेम, पासवर्ड (एन्क्रिप्टेड), अकाउंट की सेटिंग्स</>} /></li>
							<li><T en={<><strong className="text-(--color-darktext)">Order Information:</strong> Order history, purchase preferences, payment information</>} hi={<><strong className="text-(--color-darktext)">ऑर्डर की जानकारी:</strong> ऑर्डर हिस्ट्री, ख़रीदारी की पसंद, भुगतान की जानकारी</>} /></li>
							<li><T en={<><strong className="text-(--color-darktext)">Communication Data:</strong> Correspondence, inquiries, feedback, and messages</>} hi={<><strong className="text-(--color-darktext)">बातचीत की जानकारी:</strong> चिट्ठी-पत्री, पूछताछ, फ़ीडबैक और मैसेज</>} /></li>
						</ul>

						<h3 className="text-xl font-semibold text-(--color-darktext) mb-3 mt-6"><T en="2.2 Automatically Collected Information" hi="2.2 अपने-आप मिलने वाली जानकारी" /></h3>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							<T en="When you visit our website, we may automatically collect:" hi="जब आप हमारी वेबसाइट पर आते हैं, तो हम अपने-आप ये जानकारी ले सकते हैं:" />
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li><T en="IP address and device information" hi="IP पता और डिवाइस की जानकारी" /></li>
							<li><T en="Browser type and version" hi="ब्राउज़र का नाम और वर्ज़न" /></li>
							<li><T en="Operating system" hi="ऑपरेटिंग सिस्टम" /></li>
							<li><T en="Pages visited and time spent on pages" hi="कौन-से पेज देखे और उन पर कितना समय बिताया" /></li>
							<li><T en="Referring website addresses" hi="जिस वेबसाइट से आप यहाँ आए, उसका पता" /></li>
							<li><T en="Cookies and similar tracking technologies" hi="कुकीज़ और इसी तरह की ट्रैकिंग तकनीक" /></li>
						</ul>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4"><T en="3. How We Use Your Information" hi="3. हम आपकी जानकारी का इस्तेमाल कैसे करते हैं" /></h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							<T en="We use the information we collect for the following purposes:" hi="हम ली गई जानकारी का इस्तेमाल इन कामों के लिए करते हैं:" />
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li><T en={<><strong className="text-(--color-darktext)">Service Delivery:</strong> To process and fulfill your orders, manage your account, and provide customer support</>} hi={<><strong className="text-(--color-darktext)">सेवा देना:</strong> आपके ऑर्डर तैयार करके पहुँचाने, आपका अकाउंट संभालने और ग्राहक सहायता देने के लिए</>} /></li>
							<li><T en={<><strong className="text-(--color-darktext)">Communication:</strong> To respond to your inquiries, send order confirmations, updates, and notifications</>} hi={<><strong className="text-(--color-darktext)">बातचीत:</strong> आपके सवालों का जवाब देने, ऑर्डर कन्फ़र्मेशन, अपडेट और सूचनाएँ भेजने के लिए</>} /></li>
							<li><T en={<><strong className="text-(--color-darktext)">Business Operations:</strong> To manage our business, improve our services, and maintain records</>} hi={<><strong className="text-(--color-darktext)">बिज़नेस चलाना:</strong> अपना बिज़नेस चलाने, सेवाएँ बेहतर करने और रिकॉर्ड रखने के लिए</>} /></li>
							<li><T en={<><strong className="text-(--color-darktext)">Legal Compliance:</strong> To comply with applicable laws, regulations, and legal processes</>} hi={<><strong className="text-(--color-darktext)">क़ानून का पालन:</strong> लागू क़ानूनों, नियमों और क़ानूनी प्रक्रियाओं का पालन करने के लिए</>} /></li>
							<li><T en={<><strong className="text-(--color-darktext)">Marketing:</strong> To send you promotional materials, newsletters, and special offers (with your consent)</>} hi={<><strong className="text-(--color-darktext)">मार्केटिंग:</strong> आपको प्रचार सामग्री, न्यूज़लेटर और ख़ास ऑफ़र भेजने के लिए (आपकी सहमति से)</>} /></li>
							<li><T en={<><strong className="text-(--color-darktext)">Security:</strong> To protect against fraud, unauthorized access, and other security threats</>} hi={<><strong className="text-(--color-darktext)">सुरक्षा:</strong> धोखाधड़ी, बिना इजाज़त पहुँच और दूसरे सुरक्षा ख़तरों से बचाव के लिए</>} /></li>
							<li><T en={<><strong className="text-(--color-darktext)">Analytics:</strong> To analyze website usage, improve user experience, and optimize our services</>} hi={<><strong className="text-(--color-darktext)">एनालिटिक्स:</strong> वेबसाइट का इस्तेमाल समझने, आपका अनुभव बेहतर करने और सेवाएँ सुधारने के लिए</>} /></li>
						</ul>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4"><T en="4. How We Share Your Information" hi="4. हम आपकी जानकारी किसके साथ साझा करते हैं" /></h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							<T en="We do not sell your personal information to third parties. We may share your information only in the following circumstances:" hi="हम आपकी निजी जानकारी किसी बाहरी (थर्ड पार्टी) को नहीं बेचते। हम आपकी जानकारी सिर्फ़ इन हालात में साझा कर सकते हैं:" />
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li><T en={<><strong className="text-(--color-darktext)">Service Providers:</strong> With trusted third-party service providers who assist us in operating our business, such as payment processors, shipping companies, and IT service providers (all bound by confidentiality agreements)</>} hi={<><strong className="text-(--color-darktext)">सेवा देने वाले:</strong> भरोसेमंद बाहरी (थर्ड-पार्टी) सेवा देने वालों के साथ, जो हमारा बिज़नेस चलाने में मदद करते हैं, जैसे पेमेंट प्रोसेसर, शिपिंग कंपनियाँ और IT सेवा देने वाले (ये सभी जानकारी गुप्त रखने के समझौते से बँधे हैं)</>} /></li>
							<li><T en={<><strong className="text-(--color-darktext)">Legal Requirements:</strong> When required by law, regulation, court order, or government request</>} hi={<><strong className="text-(--color-darktext)">क़ानूनी ज़रूरत:</strong> जब क़ानून, नियम, अदालत का आदेश या सरकार की माँग हो</>} /></li>
							<li><T en={<><strong className="text-(--color-darktext)">Business Transfers:</strong> In connection with a merger, acquisition, or sale of assets (with notice to users)</>} hi={<><strong className="text-(--color-darktext)">बिज़नेस का ट्रांसफ़र:</strong> बिज़नेस के मर्जर, किसी और के द्वारा बिज़नेस ख़रीदे जाने या संपत्ति बेचने के समय (यूज़र्स को सूचना देकर)</>} /></li>
							<li><T en={<><strong className="text-(--color-darktext)">Protection of Rights:</strong> To protect our rights, property, or safety, or that of our users or others</>} hi={<><strong className="text-(--color-darktext)">अधिकारों की रक्षा:</strong> अपने, अपने यूज़र्स या दूसरों के अधिकारों, संपत्ति या सुरक्षा की रक्षा के लिए</>} /></li>
							<li><T en={<><strong className="text-(--color-darktext)">With Your Consent:</strong> When you have given us explicit consent to share your information</>} hi={<><strong className="text-(--color-darktext)">आपकी सहमति से:</strong> जब आपने अपनी जानकारी साझा करने के लिए हमें साफ़ तौर पर सहमति दी हो</>} /></li>
						</ul>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4"><T en="5. Data Security" hi="5. डेटा की सुरक्षा" /></h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							<T en="We implement appropriate technical and organizational security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. These measures include:" hi="आपकी निजी जानकारी को बिना इजाज़त देखे जाने, बदले जाने, किसी को बताए जाने या नष्ट होने से बचाने के लिए हम सही तकनीकी और संस्था के स्तर के सुरक्षा उपाय अपनाते हैं। इनमें शामिल हैं:" />
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li><T en="Encryption of sensitive data in transit and at rest" hi="संवेदनशील डेटा को भेजते समय और सेव रहते समय, दोनों में एन्क्रिप्ट करना" /></li>
							<li><T en="Secure password storage using industry-standard hashing algorithms" hi="इंडस्ट्री-स्टैंडर्ड हैशिंग से पासवर्ड को सुरक्षित रखना" /></li>
							<li><T en="Regular security audits and vulnerability assessments" hi="नियमित सुरक्षा ऑडिट और कमज़ोरियों की जाँच" /></li>
							<li><T en="Access controls and authentication mechanisms" hi="कौन क्या देख सकता है, इस पर कंट्रोल और लॉग इन की पुष्टि (ऑथेंटिकेशन)" /></li>
							<li><T en="Employee training on data security and privacy" hi="कर्मचारियों को डेटा सुरक्षा और प्राइवेसी की ट्रेनिंग" /></li>
							<li><T en="Secure server infrastructure and data backups" hi="सुरक्षित सर्वर और डेटा का बैकअप" /></li>
						</ul>
						<p className="text-(--color-muted) leading-relaxed mt-4">
							<T en="However, no method of transmission over the Internet or electronic storage is 100% secure. While we strive to use commercially acceptable means to protect your information, we cannot guarantee absolute security." hi="फिर भी, इंटरनेट पर डेटा भेजने या इलेक्ट्रॉनिक तरीके से रखने का कोई भी तरीका 100% सुरक्षित नहीं होता। हम आपकी जानकारी बचाने के लिए कारोबार में मान्य तरीके अपनाने की पूरी कोशिश करते हैं, लेकिन पूरी सुरक्षा की गारंटी नहीं दे सकते।" />
						</p>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4"><T en="6. Cookies and Tracking Technologies" hi="6. कुकीज़ और ट्रैकिंग तकनीक" /></h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							<T en="We use cookies and similar tracking technologies to enhance your experience on our website. Cookies are small text files stored on your device that help us:" hi="हमारी वेबसाइट पर आपका अनुभव बेहतर बनाने के लिए हम कुकीज़ और इसी तरह की ट्रैकिंग तकनीक का इस्तेमाल करते हैं। कुकीज़ छोटी टेक्स्ट फ़ाइलें होती हैं जो आपके डिवाइस में सेव होती हैं और इन कामों में हमारी मदद करती हैं:" />
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li><T en="Remember your preferences and settings" hi="आपकी पसंद और सेटिंग्स याद रखना" /></li>
							<li><T en="Analyze website traffic and usage patterns" hi="वेबसाइट पर आने वालों और इस्तेमाल के तरीकों को समझना" /></li>
							<li><T en="Provide personalized content and recommendations" hi="आपके हिसाब से कंटेंट और सुझाव दिखाना" /></li>
							<li><T en="Improve website functionality and performance" hi="वेबसाइट के काम और स्पीड को बेहतर बनाना" /></li>
						</ul>
						<p className="text-(--color-muted) leading-relaxed mt-4">
							<T en="You can control cookies through your browser settings. However, disabling cookies may affect the functionality of our website." hi="आप अपने ब्राउज़र की सेटिंग्स से कुकीज़ को कंट्रोल कर सकते हैं। लेकिन कुकीज़ बंद करने से हमारी वेबसाइट के कुछ हिस्से ठीक से काम करना बंद कर सकते हैं।" />
						</p>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4"><T en="7. Your Rights and Choices" hi="7. आपके अधिकार और विकल्प" /></h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							<T en="You have the following rights regarding your personal information:" hi="अपनी निजी जानकारी को लेकर आपके ये अधिकार हैं:" />
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li><T en={<><strong className="text-(--color-darktext)">Access:</strong> Request access to your personal information</>} hi={<><strong className="text-(--color-darktext)">देखना:</strong> अपनी निजी जानकारी देखने की माँग करना</>} /></li>
							<li><T en={<><strong className="text-(--color-darktext)">Correction:</strong> Request correction of inaccurate or incomplete information</>} hi={<><strong className="text-(--color-darktext)">सुधार:</strong> गलत या अधूरी जानकारी ठीक करवाने की माँग करना</>} /></li>
							<li><T en={<><strong className="text-(--color-darktext)">Deletion:</strong> Request deletion of your personal information (subject to legal requirements)</>} hi={<><strong className="text-(--color-darktext)">हटाना:</strong> अपनी निजी जानकारी हटवाने की माँग करना (क़ानूनी ज़रूरतों को ध्यान में रखते हुए)</>} /></li>
							<li><T en={<><strong className="text-(--color-darktext)">Objection:</strong> Object to processing of your personal information</>} hi={<><strong className="text-(--color-darktext)">आपत्ति:</strong> अपनी निजी जानकारी के इस्तेमाल पर आपत्ति करना</>} /></li>
							<li><T en={<><strong className="text-(--color-darktext)">Restriction:</strong> Request restriction of processing</>} hi={<><strong className="text-(--color-darktext)">रोक:</strong> जानकारी के इस्तेमाल को सीमित करवाने की माँग करना</>} /></li>
							<li><T en={<><strong className="text-(--color-darktext)">Portability:</strong> Request transfer of your data to another service provider</>} hi={<><strong className="text-(--color-darktext)">ट्रांसफ़र:</strong> अपना डेटा किसी दूसरे सेवा देने वाले को भिजवाने की माँग करना</>} /></li>
							<li><T en={<><strong className="text-(--color-darktext)">Withdrawal of Consent:</strong> Withdraw consent at any time where processing is based on consent</>} hi={<><strong className="text-(--color-darktext)">सहमति वापस लेना:</strong> जहाँ जानकारी का इस्तेमाल आपकी सहमति पर टिका है, वहाँ कभी भी सहमति वापस लेना</>} /></li>
							<li><T en={<><strong className="text-(--color-darktext)">Opt-out:</strong> Unsubscribe from marketing communications</>} hi={<><strong className="text-(--color-darktext)">ऑप्ट-आउट:</strong> मार्केटिंग मैसेज पाना बंद करना</>} /></li>
						</ul>
						<p className="text-(--color-muted) leading-relaxed mt-4">
							<T en="To exercise these rights, please contact us using the contact information provided below." hi="इन अधिकारों का इस्तेमाल करने के लिए, नीचे दी गई संपर्क जानकारी पर हमसे संपर्क करें।" />
						</p>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4"><T en="8. Data Retention" hi="8. जानकारी कितने समय तक रखते हैं" /></h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							<T en="We retain your personal information only for as long as necessary to:" hi="हम आपकी निजी जानकारी सिर्फ़ तब तक रखते हैं, जब तक इन कामों के लिए ज़रूरी हो:" />
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li><T en="Fulfill the purposes for which it was collected" hi="जिस काम के लिए जानकारी ली गई थी, उसे पूरा करना" /></li>
							<li><T en="Comply with legal obligations (such as tax and accounting requirements)" hi="क़ानूनी ज़िम्मेदारियाँ पूरी करना (जैसे टैक्स और हिसाब-किताब की ज़रूरतें)" /></li>
							<li><T en="Resolve disputes and enforce agreements" hi="विवाद सुलझाना और समझौतों को लागू करना" /></li>
							<li><T en="Maintain business records as required by law" hi="क़ानून के हिसाब से बिज़नेस के रिकॉर्ड रखना" /></li>
						</ul>
						<p className="text-(--color-muted) leading-relaxed mt-4">
							<T en="When personal information is no longer needed, we will securely delete or anonymize it in accordance with our data retention policies." hi="जब निजी जानकारी की ज़रूरत नहीं रहेगी, तो हम अपनी डेटा रखने की नीति के अनुसार उसे सुरक्षित तरीके से मिटा देंगे या ऐसा बना देंगे कि उससे आपकी पहचान न हो सके।" />
						</p>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4"><T en="9. Third-Party Links" hi="9. दूसरी वेबसाइटों के लिंक" /></h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							<T en="Our website may contain links to third-party websites or services. We are not responsible for the privacy practices or content of these third-party sites. We encourage you to review the privacy policies of any third-party sites you visit." hi="हमारी वेबसाइट पर दूसरी (थर्ड-पार्टी) वेबसाइटों या सेवाओं के लिंक हो सकते हैं। उन वेबसाइटों के प्राइवेसी के तरीकों या कंटेंट के लिए हम ज़िम्मेदार नहीं हैं। आप जिन दूसरी वेबसाइटों पर जाएँ, उनकी प्राइवेसी पॉलिसी ज़रूर पढ़ें।" />
						</p>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4"><T en={<>10. Children&apos;s Privacy</>} hi={<>10. बच्चों की प्राइवेसी</>} /></h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							<T en="Our services are intended for business customers only and are not directed to individuals under the age of 18. We do not knowingly collect personal information from children. If we become aware that we have collected information from a child without parental consent, we will take steps to delete that information." hi="हमारी सेवाएँ सिर्फ़ बिज़नेस ग्राहकों के लिए हैं, 18 साल से कम उम्र के लोगों के लिए नहीं। हम जान-बूझकर बच्चों की निजी जानकारी नहीं लेते। अगर हमें पता चलता है कि माता-पिता की सहमति के बिना किसी बच्चे की जानकारी ली गई है, तो हम उसे हटाने के कदम उठाएँगे।" />
						</p>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4"><T en="11. Changes to Privacy Policy" hi="11. प्राइवेसी पॉलिसी में बदलाव" /></h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							<T en="We may update this Privacy Policy from time to time to reflect changes in our practices or for legal, operational, or regulatory reasons. We will notify you of any material changes by:" hi="अपने काम करने के तरीकों में बदलाव की वजह से, या क़ानूनी, कामकाजी या नियमों से जुड़े कारणों से, हम समय-समय पर इस प्राइवेसी पॉलिसी को बदल सकते हैं। किसी भी बड़े बदलाव की जानकारी हम आपको ऐसे देंगे:" />
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li><T en="Posting the updated policy on this page" hi="बदली हुई पॉलिसी इसी पेज पर डालकर" /></li>
							<li><T en={<>Updating the &quot;Last updated&quot; date</>} hi={<>&quot;पिछला अपडेट&quot; की तारीख़ बदलकर</>} /></li>
							<li><T en="Sending email notifications for significant changes (if applicable)" hi="बड़े बदलावों पर ईमेल भेजकर (जहाँ लागू हो)" /></li>
						</ul>
						<p className="text-(--color-muted) leading-relaxed mt-4">
							<T en="We encourage you to review this Privacy Policy periodically to stay informed about how we protect your information." hi="हम आपकी जानकारी कैसे सुरक्षित रखते हैं, यह जानने के लिए समय-समय पर यह प्राइवेसी पॉलिसी देखते रहें।" />
						</p>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4"><T en="12. Compliance with Indian Laws" hi="12. भारतीय क़ानूनों का पालन" /></h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							<T en="This Privacy Policy is designed to comply with applicable Indian laws and regulations, including but not limited to:" hi="यह प्राइवेसी पॉलिसी लागू भारतीय क़ानूनों और नियमों का पालन करने के लिए बनाई गई है, जिनमें ये शामिल हैं (पर सिर्फ़ यही नहीं):" />
						</p>
						<ul className="list-disc list-inside space-y-2 text-(--color-muted) leading-relaxed ml-4">
							<li><T en="The Information Technology Act, 2000" hi="सूचना प्रौद्योगिकी अधिनियम, 2000 (IT Act, 2000)" /></li>
							<li><T en="The Information Technology (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011" hi="सूचना प्रौद्योगिकी (उचित सुरक्षा पद्धतियाँ और प्रक्रियाएँ तथा संवेदनशील व्यक्तिगत डेटा या सूचना) नियम, 2011" /></li>
							<li><T en="Any other applicable data protection laws" hi="डेटा सुरक्षा से जुड़े दूसरे सभी लागू क़ानून" /></li>
						</ul>
					</motion.div>

					<motion.div variants={item} className="card p-6 sm:p-8 mb-6">
						<h2 className="text-2xl font-bold text-(--color-darktext) mb-4"><T en="13. Contact Us" hi="13. संपर्क करें" /></h2>
						<p className="text-(--color-muted) leading-relaxed mb-4">
							<T en="If you have any questions, concerns, or requests regarding this Privacy Policy or our privacy practices, please contact us:" hi="इस प्राइवेसी पॉलिसी या हमारे प्राइवेसी के तरीकों के बारे में कोई सवाल, चिंता या अनुरोध हो, तो हमसे संपर्क करें:" />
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
								<T en="Email:" hi="ईमेल:" /> <Link href="/contact" className="text-(--color-primary) hover:text-(--color-secondary) underline underline-offset-2"><T en="Contact Form" hi="संपर्क फ़ॉर्म" /></Link>
							</p>
							<p className="mt-4">
								<strong className="text-(--color-darktext)"><T en="Data Protection Officer:" hi="डेटा सुरक्षा अधिकारी:" /></strong><br />
								<T en={<>For privacy-related inquiries, please use the contact information above and mention &quot;Privacy Policy&quot; in your subject line.</>} hi={<>प्राइवेसी से जुड़े सवालों के लिए ऊपर दी गई संपर्क जानकारी का इस्तेमाल करें और विषय (subject) में &quot;Privacy Policy&quot; लिखें।</>} />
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
						<h3 className="text-2xl font-bold text-(--color-darktext) mb-4"><T en="Questions About Your Privacy?" hi="प्राइवेसी के बारे में कोई सवाल?" /></h3>
						<p className="text-(--color-muted) mb-6 max-w-2xl mx-auto">
							<T en="If you have any questions about how we handle your personal information or wish to exercise your privacy rights, please contact us." hi="अगर आपकी निजी जानकारी को हम कैसे संभालते हैं, इस बारे में कोई सवाल है या आप अपने प्राइवेसी अधिकारों का इस्तेमाल करना चाहते हैं, तो हमसे संपर्क करें।" />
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

