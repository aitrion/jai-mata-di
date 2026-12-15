'use client';

/**
 * ProductCard
 * Presentational card for a single product entry.
 * - Accessibility: link aria-label summarizes product; image alt is descriptive.
 * - Motion: subtle lift/shadow on hover, reveal-on-scroll on first paint.
 */

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { T } from "@/components/i18n/T";
import { tr, useLang } from "@/lib/i18n-client";

type Props = {
	/** Product id used to deep-link to the detail view */
	id: string;
	/** Product display name */
	name: string;
	/** Brand/manufacturer label */
	brand: string;
	/** Wholesale price shown as a small badge */
	price: number;
	/** Optional image URL; falls back to a branded placeholder */
	image?: string;
};

function getValidImageUrl(image: string | undefined): string {
	if (!image) return "/b.png";
	const trimmed = image.trim();
	// Support base64 data URLs (stored in MongoDB), regular URLs, and local paths
	if (trimmed && (
		trimmed.startsWith("data:image/") || // base64 data URL
		trimmed.startsWith("/") || // local path
		trimmed.startsWith("http") // external URL
	)) {
		return trimmed;
	}
	return "/b.png";
}

export default function ProductCard({ id, name, brand, price, image = "/b.png" }: Props) {
	const imageUrl = getValidImageUrl(image);
	const lang = useLang();
	return (
		<motion.div
			className="card group overflow-hidden h-full flex flex-col"
			whileHover={{ y: -4, scale: 1.01 }}
			whileTap={{ scale: 0.98 }}
			initial={{ opacity: 0, y: 10 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
		>
			<Link href={`/product/${id}`} className="block h-full flex flex-col" aria-label={tr(lang, `${name} by ${brand}. Wholesale ₹${price.toFixed(2)}.`, `${name}, ${brand}. थोक कीमत ₹${price.toFixed(2)}.`)}>
				<div className="relative overflow-hidden bg-linear-to-br from-(--surface-2) to-white aspect-4/3">
					<Image
						src={imageUrl}
						alt={tr(lang, `${name} product image`, `${name} की फ़ोटो`)}
						fill
						sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
						className="object-cover transition-transform duration-500 group-hover:scale-110"
						loading="lazy"
					/>
					<div className="absolute inset-0 bg-linear-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
					{/* Badge */}
					<div className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-white/95 backdrop-blur-sm px-2 py-1 rounded-lg text-xs font-semibold text-(--color-primary) shadow-sm">
						<T en="New" hi="नया" />
					</div>
				</div>
				<div className="p-4 sm:p-5 flex-1 flex flex-col">
					<h3 className="line-clamp-2 font-bold text-sm sm:text-base text-(--color-darktext) mb-1 group-hover:text-(--color-primary) transition-colors leading-tight">
						{name}
					</h3>
					<p className="line-clamp-1 text-xs sm:text-sm text-(--color-muted) mb-3">{brand}</p>
					<div className="flex items-center justify-between gap-2 mt-auto">
						<div className="flex flex-col min-w-0">
							<span className="text-xs text-(--color-muted) hidden sm:block">
								<T en="Wholesale Price" hi="थोक कीमत" />
							</span>
							<span className="text-lg sm:text-xl font-bold text-(--color-primary)">₹{price.toFixed(2)}</span>
						</div>
						<button 
							className="px-3 sm:px-4 py-2 bg-linear-to-r from-(--color-primary) to-(--color-secondary) text-white text-xs sm:text-sm font-semibold rounded-lg hover:shadow-lg transition-all transform hover:scale-105 active:scale-95 whitespace-nowrap"
							onClick={(e) => e.preventDefault()}
						>
							<span className="hidden sm:inline">
								<T en="View Details" hi="पूरी जानकारी" />
							</span>
							<span className="sm:hidden">
								<T en="View" hi="देखें" />
							</span>
						</button>
					</div>
				</div>
			</Link>
		</motion.div>
	);
}


