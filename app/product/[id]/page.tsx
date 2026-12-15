import { cache } from "react";
import { getProductById, listProducts } from "@/lib/db/products";
import ProductDetailClient from "./ProductDetailClient";
import { T } from "@/components/i18n/T";

/** The page title and the page itself both need the product: load it from the database once per visit. */
const loadProduct = cache(getProductById);

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
	const { id } = await params;
	const product = await loadProduct(id);
	if (!product) return { title: "Product Not Found" };
	return {
		title: `${product.name}`,
		description: `${product.brand} — ${product.pack_size}. Wholesale price ₹${product.wholesale_price.toFixed(2)}.`,
		openGraph: {
			title: product.name,
			description: `${product.brand} — ${product.pack_size}.`,
			images: ["/og-hero.png"],
		},
	};
}

function getValidImageUrl(images: string[] | undefined): string {
	if (!images || images.length === 0) return "/b.png";
	const firstImage = images[0];
	// Support base64 data URLs (stored in MongoDB), regular URLs, and local paths
	if (firstImage && firstImage.trim() && firstImage !== "/vercel.svg" && (
		firstImage.startsWith("data:image/") || // base64 data URL
		firstImage.startsWith("/") || // local path
		firstImage.startsWith("http") // external URL
	)) {
		return firstImage;
	}
	return "/b.png";
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
	const { id } = await params;
	const product = await loadProduct(id);
	if (!product) {
		return (
			<div className="max-w-wrap container-px py-16">
				<div className="card p-12 text-center">
					<div className="text-6xl mb-4">❌</div>
					<h1 className="text-2xl font-bold text-(--color-darktext) mb-3">
						<T en="Product Not Found" hi="उत्पाद नहीं मिला" />
					</h1>
					<p className="text-lg text-(--color-muted) mb-6">
						<T en={<>The product you&apos;re looking for doesn&apos;t exist or has been removed.</>} hi="आप जो उत्पाद ढूँढ रहे हैं, वह मौजूद नहीं है या हटा दिया गया है।" />
					</p>
					<a href="/shop" className="btn btn-primary">
						<T en="Browse Products" hi="उत्पाद देखें" />
					</a>
				</div>
			</div>
		);
	}
	// Query a few related items by primary category. Exclude current product.
	const relatedData = await listProducts({ category: product.categories[0], pageSize: 4, page: 1 });
	const related = relatedData.items.filter((p) => p.id !== product.id);
	const imageUrl = getValidImageUrl(product.images);
	return (
		<div className="max-w-wrap container-px py-12">
			<ProductDetailClient product={product} imageUrl={imageUrl} related={related} />
		</div>
	);
}


