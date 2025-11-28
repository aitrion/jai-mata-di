import { NextRequest, NextResponse } from "next/server";
import { getProductById, updateProduct, deleteProduct } from "@/lib/db/products";
import { requireAdmin } from "../../_guard";
import { Product } from "@/lib/types";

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

		const updates: Partial<Omit<Product, "id" | "createdAt">> = {};

		if (body.name !== undefined) updates.name = String(body.name);
		if (body.brand !== undefined) updates.brand = String(body.brand);
		if (body.manufacturer !== undefined) updates.manufacturer = String(body.manufacturer);
		if (body.pack_size !== undefined) updates.pack_size = String(body.pack_size);
		if (body.mrp !== undefined) updates.mrp = Number(body.mrp);
		if (body.wholesale_price !== undefined) updates.wholesale_price = Number(body.wholesale_price);
		if (body.min_order_qty !== undefined) updates.min_order_qty = Number(body.min_order_qty);
		if (body.sku !== undefined) updates.sku = String(body.sku);
		if (body.hsn_code !== undefined) updates.hsn_code = String(body.hsn_code);
		if (body.description !== undefined) updates.description = String(body.description);
		if (body.images !== undefined) updates.images = Array.isArray(body.images) ? body.images : [];
		if (body.categories !== undefined) updates.categories = Array.isArray(body.categories) ? body.categories : [];
		if (body.stock !== undefined) updates.stock = Number(body.stock);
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

