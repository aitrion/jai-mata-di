import { NextResponse } from "next/server";
import { getDb } from "@/lib/db/mongodb";
import { requireAdmin } from "../_guard";

/**
 * Clean images from MongoDB products
 * Options:
 * - Remove all images: ?action=removeAll
 * - Remove only base64 images: ?action=removeBase64
 * - Remove only URL images: ?action=removeUrls
 * 
 * Visit: http://localhost:3000/api/admin/clean-images?action=removeAll
 */
export async function POST(req: Request) {
	try {
		const guard = await requireAdmin();
		if (guard) return guard;

		const { searchParams } = new URL(req.url);
		// No default: wiping images must be asked for explicitly.
		const action = searchParams.get("action");
		if (!action || !["removeAll", "removeBase64", "removeUrls"].includes(action)) {
			return NextResponse.json({ error: "Pass ?action=removeAll, removeBase64 or removeUrls" }, { status: 400 });
		}

		const db = await getDb();
		const collection = db.collection("products");

		let result;
		let message = "";

		switch (action) {
			case "removeAll":
				result = await collection.updateMany(
					{ images: { $exists: true } },
					{ $set: { images: [] } }
				);
				message = `Removed all images from ${result.modifiedCount} products`;
				break;

			case "removeBase64":
				// Remove only base64 images (data:image/...)
				const products = await collection.find({ images: { $exists: true, $ne: [] } }).toArray();
				let modifiedCount = 0;
				
				for (const product of products) {
					const filteredImages = (product.images || []).filter(
						(img: string) => !img.startsWith("data:image/")
					);
					
					if (filteredImages.length !== (product.images || []).length) {
						await collection.updateOne(
							{ _id: product._id },
							{ $set: { images: filteredImages } }
						);
						modifiedCount++;
					}
				}
				message = `Removed base64 images from ${modifiedCount} products`;
				result = { modifiedCount };
				break;

			case "removeUrls":
				// Remove only URL images (not base64)
				const products2 = await collection.find({ images: { $exists: true, $ne: [] } }).toArray();
				let modifiedCount2 = 0;
				
				for (const product of products2) {
					const filteredImages = (product.images || []).filter(
						(img: string) => img.startsWith("data:image/")
					);
					
					if (filteredImages.length !== (product.images || []).length) {
						await collection.updateOne(
							{ _id: product._id },
							{ $set: { images: filteredImages } }
						);
						modifiedCount2++;
					}
				}
				message = `Removed URL images from ${modifiedCount2} products`;
				result = { modifiedCount: modifiedCount2 };
				break;

			default:
				return NextResponse.json(
					{ error: "Invalid action. Use: removeAll, removeBase64, or removeUrls" },
					{ status: 400 }
				);
		}

		return NextResponse.json({
			success: true,
			message,
			result,
			action,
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

