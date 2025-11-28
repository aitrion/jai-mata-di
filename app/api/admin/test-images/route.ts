import { NextResponse } from "next/server";
import { getDb } from "@/lib/db/mongodb";
import { requireAdmin } from "../_guard";

/**
 * Test endpoint to check images in MongoDB
 * Shows which products have images and their sizes
 * Visit: http://localhost:3000/api/admin/test-images
 */
export async function GET() {
	try {
		const guard = await requireAdmin();
		if (guard) return guard;

		const db = await getDb();
		const collection = db.collection("products");

		// Get all products with images
		const products = await collection.find({ images: { $exists: true, $ne: [] } }).toArray();

		const imageStats = products.map((product: any) => {
			const images = product.images || [];
			return {
				productId: product._id.toString(),
				productName: product.name,
				imageCount: images.length,
				images: images.map((img: string, index: number) => {
					const isBase64 = img.startsWith("data:image/");
					const size = isBase64 ? Math.round((img.length * 3) / 4) : 0; // Approximate base64 size
					return {
						index,
						type: isBase64 ? "base64" : "url",
						sizeKB: isBase64 ? Math.round(size / 1024) : "unknown",
						preview: isBase64 ? img.substring(0, 50) + "..." : img,
					};
				}),
			};
		});

		const totalProducts = await collection.countDocuments({});
		const productsWithImages = imageStats.length;
		const totalImages = imageStats.reduce((sum, p) => sum + p.imageCount, 0);
		const base64Images = imageStats.reduce(
			(sum, p) => sum + p.images.filter((img: any) => img.type === "base64").length,
			0
		);

		return NextResponse.json({
			success: true,
			summary: {
				totalProducts,
				productsWithImages,
				totalImages,
				base64Images,
				urlImages: totalImages - base64Images,
			},
			products: imageStats,
			timestamp: new Date().toISOString(),
		});
	} catch (error) {
		const errorMessage = error instanceof Error ? error.message : "Unknown error";
		return NextResponse.json(
			{
				success: false,
				error: errorMessage,
				timestamp: new Date().toISOString(),
			},
			{ status: 500 }
		);
	}
}

