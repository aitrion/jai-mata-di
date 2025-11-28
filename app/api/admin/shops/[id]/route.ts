import { NextRequest, NextResponse } from "next/server";
import { getShopById, updateShop, deleteShop } from "@/lib/db/shops";
import { requireAdmin } from "../../_guard";
import { Shop } from "@/lib/types";

export async function GET(
	req: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	try {
		const guard = await requireAdmin();
		if (guard) return guard;

		const { id } = await params;
		const shop = await getShopById(id);

		if (!shop) {
			return NextResponse.json({ error: "Shop not found" }, { status: 404 });
		}

		return Response.json(shop);
	} catch (error) {
		console.error("Error fetching shop:", error);
		return NextResponse.json({ error: "Failed to fetch shop" }, { status: 500 });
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

		const updates: Partial<Omit<Shop, "id" | "joinedAt">> = {};

		if (body.name !== undefined) updates.name = String(body.name);
		if (body.owner_name !== undefined) updates.owner_name = String(body.owner_name);
		if (body.phone !== undefined) updates.phone = String(body.phone);
		if (body.address !== undefined) updates.address = String(body.address);
		if (body.gst_number !== undefined) updates.gst_number = body.gst_number ? String(body.gst_number) : undefined;

		const updatedShop = await updateShop(id, updates);

		if (!updatedShop) {
			return NextResponse.json({ error: "Shop not found" }, { status: 404 });
		}

		return Response.json(updatedShop);
	} catch (error) {
		console.error("Error updating shop:", error);
		return NextResponse.json({ error: "Failed to update shop" }, { status: 500 });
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
		const deleted = await deleteShop(id);

		if (!deleted) {
			return NextResponse.json({ error: "Shop not found" }, { status: 404 });
		}

		return NextResponse.json({ success: true, message: "Shop deleted successfully" });
	} catch (error) {
		console.error("Error deleting shop:", error);
		return NextResponse.json({ error: "Failed to delete shop" }, { status: 500 });
	}
}
