import { NextRequest, NextResponse } from "next/server";
import { listProducts, createProduct } from "@/lib/db/products";
import { requireAdmin } from "../_guard";
import { Product } from "@/lib/types";

export async function GET(req: NextRequest) {
	try {
	const guard = await requireAdmin();
	if (guard) return guard;
	const { searchParams } = new URL(req.url);
	const page = Number(searchParams.get("page") || "1");
		const pageSize = Number(searchParams.get("pageSize") || "50");
	const search = searchParams.get("search") || undefined;
	const category = searchParams.get("category") || undefined;
	const sort = (searchParams.get("sort") || "relevance") as any;
		const data = await listProducts({ page, pageSize, search, category, sort });
	return Response.json(data);
	} catch (error) {
		console.error("Error fetching products:", error);
		return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
	}
}

export async function POST(req: NextRequest) {
	try {
		const guard = await requireAdmin();
		if (guard) return guard;

		const body = await req.json();
		const {
			name,
			brand,
			manufacturer,
			pack_size,
			mrp,
			wholesale_price,
			min_order_qty,
			sku,
			hsn_code,
			description,
			images,
			categories,
			stock,
			manufacturing_date,
			expiry_date,
		} = body;

		// Validate required fields
		if (!name || !brand || !manufacturer || !mrp || !wholesale_price || !stock) {
			return NextResponse.json(
				{ error: "Missing required fields" },
				{ status: 400 }
			);
		}

		const product: Omit<Product, "id" | "createdAt" | "updatedAt"> = {
			name: String(name),
			brand: String(brand),
			manufacturer: String(manufacturer),
			pack_size: String(pack_size || ""),
			mrp: Number(mrp),
			wholesale_price: Number(wholesale_price),
			min_order_qty: Number(min_order_qty || 1),
			sku: String(sku || ""),
			hsn_code: String(hsn_code || ""),
			description: String(description || ""),
			images: Array.isArray(images) ? images : [],
			categories: Array.isArray(categories) ? categories : [],
			stock: Number(stock),
			manufacturing_date: manufacturing_date ? String(manufacturing_date) : undefined,
			expiry_date: expiry_date ? String(expiry_date) : undefined,
		};

		const newProduct = await createProduct(product);
		return NextResponse.json(newProduct, { status: 201 });
	} catch (error) {
		console.error("Error creating product:", error);
		return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
	}
}


