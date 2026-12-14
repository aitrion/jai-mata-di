import { NextRequest, NextResponse } from "next/server";
import { getProductById, updateProduct, deleteProduct } from "@/lib/db/products";
import { requireAdmin } from "../../_guard";
import { Product } from "@/lib/types";
import { num, str } from "@/lib/validate";

export async function GET(
	req: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	try {
		const guard = await requireAdmin();
		if (guard) return guard;

		const { id } = await params;
		const product = await getProductById(id);

		if (!product) {
			return NextResponse.json({ error: "Product not found" }, { status: 404 });
		}

		// ?lite=1 skips the (possibly large, base64) images, e.g. for the bill page's MRP lookup.
		if (new URL(req.url).searchParams.get("lite") === "1") {
			return Response.json({ ...product, images: [], description: "" });
		}
		return Response.json(product);
	} catch (error) {
		console.error("Error fetching product:", error);
		return NextResponse.json({ error: "Failed to fetch product" }, { status: 500 });
	}
}

export async function PUT(
	req: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	try {
		const guard = await requireAdmin();
		if (guard) return guard;

		const { id } = await params;
		const body = await req.json();

		const existing = await getProductById(id);
		if (!existing) {
			return NextResponse.json({ error: "Product not found" }, { status: 404 });
		}

		const updates: Partial<Omit<Product, "id" | "createdAt">> = {};
		const text = (key: "name" | "brand" | "manufacturer", max: number) => {
			if (body[key] === undefined) return true;
			const v = str(body[key], { max });
			if (v) updates[key] = v;
			return !!v;
		};
		const number = (key: "mrp" | "wholesale_price" | "stock" | "min_order_qty", opts: { min?: number; integer?: boolean }) => {
			if (body[key] === undefined) return true;
			const v = num(body[key], opts);
			if (v !== null) updates[key] = v;
			return v !== null;
		};
		if (!text("name", 200) || !text("brand", 120) || !text("manufacturer", 120)) {
			return NextResponse.json({ error: "Name, brand and manufacturer can't be empty." }, { status: 400 });
		}
		if (!number("mrp", { min: 0 }) || !number("wholesale_price", { min: 0 }) || !number("stock", { min: 0, integer: true }) || !number("min_order_qty", { min: 1, integer: true })) {
			return NextResponse.json({ error: "Prices and stock must be numbers of 0 or more (minimum order 1 or more)." }, { status: 400 });
		}
		if ((updates.wholesale_price ?? existing.wholesale_price) > (updates.mrp ?? existing.mrp)) {
			return NextResponse.json({ error: "Wholesale price can't be more than MRP." }, { status: 400 });
		}
		if (body.pack_size !== undefined) updates.pack_size = String(body.pack_size ?? "").trim();
		if (body.sku !== undefined) updates.sku = String(body.sku ?? "").trim();
		if (body.hsn_code !== undefined) updates.hsn_code = String(body.hsn_code ?? "").trim();
		if (body.description !== undefined) updates.description = String(body.description ?? "");
		if (body.images !== undefined) updates.images = Array.isArray(body.images) ? body.images.filter((i: unknown) => typeof i === "string") : [];
		if (body.categories !== undefined) {
			updates.categories = Array.isArray(body.categories) ? body.categories.filter((c: unknown) => typeof c === "string" && c.trim()).map((c: string) => c.trim()) : [];
		}
		if (body.manufacturing_date !== undefined) {
			updates.manufacturing_date = body.manufacturing_date ? String(body.manufacturing_date) : undefined;
		}
		if (body.expiry_date !== undefined) {
			updates.expiry_date = body.expiry_date ? String(body.expiry_date) : undefined;
		}

		const updatedProduct = await updateProduct(id, updates);

		if (!updatedProduct) {
			return NextResponse.json({ error: "Product not found" }, { status: 404 });
		}

		return Response.json(updatedProduct);
	} catch (error) {
		console.error("Error updating product:", error);
		return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
	}
}

export async function DELETE(
	req: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	try {
		const guard = await requireAdmin();
		if (guard) return guard;

		const { id } = await params;
		const deleted = await deleteProduct(id);

		if (!deleted) {
			return NextResponse.json({ error: "Product not found" }, { status: 404 });
		}

		return NextResponse.json({ success: true, message: "Product deleted successfully" });
	} catch (error) {
		console.error("Error deleting product:", error);
		return NextResponse.json({ error: "Failed to delete product" }, { status: 500 });
	}
}

