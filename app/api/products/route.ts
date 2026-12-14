import { NextRequest, NextResponse } from "next/server";
import { listProducts, type ProductQuery } from "@/lib/db/products";

export async function GET(req: NextRequest) {
	try {
	const { searchParams } = new URL(req.url);
	const page = Number(searchParams.get("page") || "1");
	const pageSize = Number(searchParams.get("pageSize") || "12");
	const search = searchParams.get("search") || undefined;
	const category = searchParams.get("category") || undefined;
	const manufacturer = searchParams.get("manufacturer") || undefined;
	const min_order_qty = searchParams.get("min_order_qty");
	const sortParam = searchParams.get("sort") || "relevance";
	const sort: ProductQuery["sort"] = (["relevance", "price_asc", "price_desc", "newest"] as const).includes(sortParam as never) ? (sortParam as ProductQuery["sort"]) : "relevance";

		const data = await listProducts({
		page: Number.isFinite(page) ? page : 1,
		pageSize: [12, 24, 48].includes(pageSize) ? pageSize : 12,
		search,
		category,
		manufacturer,
		min_order_qty: min_order_qty ? Number(min_order_qty) : undefined,
		sort,
	});

	// ?lite=1 drops the (base64, possibly large) images and descriptions, e.g. for the order picker.
	if (searchParams.get("lite") === "1") {
		return Response.json({ ...data, items: data.items.map((p) => ({ ...p, images: [], description: "" })) }, { status: 200 });
	}
	return Response.json(data, { status: 200 });
	} catch (error) {
		console.error("Error fetching products:", error);
		const errorMessage = error instanceof Error ? error.message : "Failed to fetch products";
		// Check if it's a database connection error
		if (errorMessage.includes("MONGO_URI") || errorMessage.includes("MONGO_DB_NAME") || errorMessage.includes("Database connection")) {
			return NextResponse.json(
				{ 
					error: "Database connection failed. Please check your MongoDB configuration.",
					items: [],
					totalCount: 0,
					page: 1,
					pageSize: 12,
					totalPages: 0,
				}, 
				{ status: 503 }
			);
		}
		return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
	}
}


