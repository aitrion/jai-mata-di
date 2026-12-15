"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";

type Product = {
	id: string;
	name: string;
	brand: string;
	manufacturer: string;
	pack_size: string;
	min_order_qty: number;
	mrp: number;
	wholesale_price: number;
	description?: string;
	categories: string[];
	images?: string[];
};

export default function ProductDetailClient({ product, imageUrl, related }: { product: Product; imageUrl: string; related: Product[] }) {
	return (
		<>
			<div className="grid gap-8 lg:grid-cols-2">
				{/* Gallery */}
				<motion.div
					className="card overflow-hidden group"
					initial={{ opacity: 0, x: -20 }}
					animate={{ opacity: 1, x: 0 }}
					transition={{ duration: 0.3 }}
					whileHover={{ scale: 1.01 }}
				>
					<div className="relative aspect-square w-full overflow-hidden">
						<Image
							src={imageUrl}
							alt={product.name}
							fill
							sizes="(min-width: 1024px) 50vw, 100vw"
							className="object-cover transition-transform duration-700 group-hover:scale-110"
							priority
						/>
						<div className="absolute top-4 right-4">
							<span className="badge">Featured</span>
						</div>
					</div>
				</motion.div>
				
				<motion.div
					initial={{ opacity: 0, x: 20 }}
					animate={{ opacity: 1, x: 0 }}
					transition={{ duration: 0.3 }}
				>
					<div className="mb-4">
						<span className="text-sm text-(--color-primary) font-semibold">{product.categories[0] || 'Medical'}</span>
					</div>
					<h1 className="heading-underline text-(length:--text-h1) font-bold tracking-wide text-(--color-darktext)">{product.name}</h1>
					<p className="mt-3 text-lg text-(--color-muted)">
						<span className="font-semibold text-(--color-darktext)">{product.brand}</span> • {product.manufacturer}
					</p>
					
					{/* Price Highlight */}
					<div className="mt-6 p-6 rounded-2xl bg-linear-to-br from-(--color-primary)/10 to-(--color-secondary)/10 border-2 border-(--color-primary)/20">
						<div className="flex items-baseline gap-4">
							<div>
								<div className="text-sm text-(--color-muted) mb-1">Wholesale Price</div>
								<div className="text-4xl font-bold text-(--color-primary)">₹{product.wholesale_price.toFixed(2)}</div>
							</div>
							<div className="ml-auto text-right">
								<div className="text-sm text-(--color-muted) mb-1">MRP</div>
								<div className="text-xl font-semibold text-(--color-darktext) line-through opacity-60">₹{product.mrp.toFixed(2)}</div>
							</div>
						</div>
					</div>

					{/* Product Details Grid */}
					<div className="mt-6 grid grid-cols-2 gap-4">
					<motion.div
						className="card p-5 group hover-lift"
						whileHover={{ scale: 1.02 }}
						initial={{ opacity: 0, y: 10 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.3 }}
					>
							<div className="flex items-center gap-3 mb-2">
								<div className="h-10 w-10 rounded-lg bg-linear-to-br from-(--color-primary)/10 to-(--color-secondary)/10 flex items-center justify-center">
									<span className="text-xl">📦</span>
								</div>
								<div>
									<div className="text-xs text-(--color-muted)">Pack Size</div>
									<div className="font-bold text-(--color-darktext)">{product.pack_size}</div>
								</div>
							</div>
						</motion.div>
					<motion.div
						className="card p-5 group hover-lift"
						whileHover={{ scale: 1.02 }}
						initial={{ opacity: 0, y: 10 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.3, delay: 0.05 }}
					>
							<div className="flex items-center gap-3 mb-2">
								<div className="h-10 w-10 rounded-lg bg-linear-to-br from-(--color-primary)/10 to-(--color-secondary)/10 flex items-center justify-center">
									<span className="text-xl">🔢</span>
								</div>
								<div>
									<div className="text-xs text-(--color-muted)">Min. Order</div>
									<div className="font-bold text-(--color-darktext)">{product.min_order_qty} units</div>
								</div>
							</div>
						</motion.div>
					</div>

					{/* Description */}
					{product.description && (
						<div className="mt-6 card p-6">
							<h3 className="font-bold text-lg text-(--color-darktext) mb-3">Product Description</h3>
							<p className="text-(--color-muted) leading-relaxed">{product.description}</p>
						</div>
					)}

					{/* Action Buttons */}
					<div className="mt-8 flex flex-wrap gap-4">
						<Link
							href={`/contact?product=${encodeURIComponent(product.id)}`}
							className="btn btn-primary text-lg px-8 py-4 shadow-glow-hover flex-1 min-w-[200px] justify-center"
						>
							Request Quote
						</Link>
						<a
							href="tel:+918789853926"
							className="btn btn-outline text-lg px-8 py-4 flex-1 min-w-[200px] justify-center"
						>
							Call Sales
						</a>
						<a
							href="https://wa.me/918789853926"
							target="_blank"
							rel="noreferrer"
							className="btn btn-ghost text-lg px-8 py-4 flex-1 min-w-[200px] justify-center"
						>
							WhatsApp
						</a>
					</div>

					{/* Trust Badges */}
					<div className="mt-8 pt-8 border-t border-(--border-light)">
						<div className="grid grid-cols-3 gap-4 text-center">
							<div>
								<div className="text-2xl mb-2">✅</div>
								<div className="text-xs text-(--color-muted)">Genuine</div>
							</div>
							<div>
								<div className="text-2xl mb-2">🚚</div>
								<div className="text-xs text-(--color-muted)">Fast Delivery</div>
							</div>
							<div>
								<div className="text-2xl mb-2">💰</div>
								<div className="text-xs text-(--color-muted)">Best Price</div>
							</div>
						</div>
					</div>
				</motion.div>
			</div>

			{/* Related products */}
			{related.length > 0 && (
				<motion.section
					className="mt-16"
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.4 }}
				>
					<div className="flex items-center justify-between mb-8">
						<h2 className="heading-underline text-2xl font-bold text-(--color-darktext) inline-block">
							Related Products
						</h2>
						<Link href="/shop" className="text-sm text-(--color-primary) hover:text-(--color-secondary) font-semibold transition-colors">
							View All →
						</Link>
					</div>
					<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
						{related.map((r) => (
							<ProductCard
								key={r.id}
								id={r.id}
								name={r.name}
								brand={r.brand}
								price={r.wholesale_price}
								image={r.images?.[0]}
							/>
						))}
					</div>
				</motion.section>
			)}
		</>
	);
}

