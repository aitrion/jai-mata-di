"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

type Testimonial = { quote: string; author: string; role?: string; rating?: number };

const defaultItems: Testimonial[] = [
	{ quote: "Reliable deliveries and genuine stock every time. Jai Mata Di Enterprises has been our trusted partner for over 2 years.", author: "Shree Pharmacy", rating: 5 },
	{ quote: "Great wholesale pricing and quick responses. Their customer service is exceptional and products are always authentic.", author: "HealthPlus Medico", rating: 5 },
	{ quote: "Trusted partner for our shop in Katihar. Same-day dispatch and competitive prices make them our preferred supplier.", author: "City Care Pharma", rating: 5 },
];

export default function Testimonials({ items = defaultItems }: { items?: Testimonial[] }) {
	const [idx, setIdx] = useState(0);
	useEffect(() => {
		const t = setInterval(() => setIdx((i) => (i + 1) % items.length), 5000);
		return () => clearInterval(t);
	}, [items.length]);

	return (
		<div className="relative">
			<motion.div
				initial={{ opacity: 0, y: 20 }}
				whileInView={{ opacity: 1, y: 0 }}
				viewport={{ once: true }}
				transition={{ duration: 0.6 }}
				className="text-center mb-8"
			>
				<h2 className="heading-underline text-3xl md:text-4xl font-bold text-[--color-darktext] inline-block">
					What Our Partners Say
				</h2>
				<p className="mt-4 text-lg text-[--color-muted] max-w-2xl mx-auto">
					Trusted by medical shops across Katihar for authentic products and reliable service
				</p>
			</motion.div>
		<div className="relative overflow-hidden">
			<AnimatePresence mode="wait">
				<motion.div
					key={idx}
						className="card p-8 sm:p-10"
						initial={{ opacity: 0, x: 50, scale: 0.95 }}
						animate={{ opacity: 1, x: 0, scale: 1 }}
						exit={{ opacity: 0, x: -50, scale: 0.95 }}
						transition={{ duration: 0.5 }}
				>
						<div className="flex items-center gap-1 mb-4">
							{[...Array(items[idx].rating || 5)].map((_, i) => (
								<svg key={i} className="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
									<path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
								</svg>
							))}
						</div>
						<p className="text-xl text-[--color-darktext] leading-relaxed">&quot;{items[idx].quote}&quot;</p>
						<div className="mt-6 pt-6 border-t border-[--border-light]">
							<p className="text-lg font-bold text-[--color-darktext]">{items[idx].author}</p>
							{items[idx].role ? (
								<p className="text-sm text-[--color-muted] mt-1">{items[idx].role}</p>
							) : (
								<p className="text-sm text-[--color-muted] mt-1">Medical Shop Partner</p>
							)}
						</div>
				</motion.div>
			</AnimatePresence>
				{/* Navigation dots */}
				<div className="flex justify-center gap-2 mt-6">
					{items.map((_, i) => (
						<button
							key={i}
							onClick={() => setIdx(i)}
							className={`h-2 rounded-full transition-all ${
								i === idx
									? "w-8 bg-linear-to-r from-[--color-primary] to-[--color-secondary]"
									: "w-2 bg-[--border-light] hover:bg-[--color-primary]/50"
							}`}
							aria-label={`Go to testimonial ${i + 1}`}
						/>
					))}
				</div>
			</div>
		</div>
	);
}


