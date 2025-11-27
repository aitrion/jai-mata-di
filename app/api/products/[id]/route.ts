import { NextRequest, NextResponse } from "next/server";
import { getProductById } from "@/lib/db/products";

export async function GET(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
	try {
	const { id } = await context.params;
		const product = await getProductById(id);
	if (!product) {
			return NextResponse.json({ error: "Not found" }, { status: 404 });
	}
	return Response.json(product, { status: 200 });
	} catch (error) {
		console.error("Error fetching product:", error);
		return NextResponse.json({ error: "Failed to fetch product" }, { status: 500 });
	}
}


