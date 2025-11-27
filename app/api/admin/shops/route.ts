import { requireAdmin } from "../_guard";
import { listShops, createShop } from "@/lib/db/shops";
import { NextRequest, NextResponse } from "next/server";
import { Shop } from "@/lib/types";

export async function GET(req: NextRequest) {
	try {
	const guard = await requireAdmin();
	if (guard) return guard;

		const { searchParams } = new URL(req.url);
		const page = Number(searchParams.get("page") || "1");
		const pageSize = Number(searchParams.get("pageSize") || "20");
		const search = searchParams.get("search") || undefined;

		const data = await listShops({
			page: Number.isFinite(page) ? page : 1,
			pageSize: [10, 20, 50, 100].includes(pageSize) ? pageSize : 20,
			search,
		});

		return Response.json(data);
	} catch (error) {
		console.error("Error fetching shops:", error);
		return NextResponse.json({ error: "Failed to fetch shops" }, { status: 500 });
	}
}

export async function POST(req: NextRequest) {
	try {
	const guard = await requireAdmin();
	if (guard) return guard;

	const body = await req.json();
	if (!body?.name || !body?.owner_name || !body?.phone || !body?.address) {
			return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
	}

		const shop: Omit<Shop, "id" | "joinedAt"> = {
			name: String(body.name),
			owner_name: String(body.owner_name),
			phone: String(body.phone),
			address: String(body.address),
			gst_number: body.gst_number ? String(body.gst_number) : undefined,
		};

		const created = await createShop(shop);
	return Response.json(created, { status: 201 });
	} catch (error) {
		console.error("Error creating shop:", error);
		return NextResponse.json({ error: "Failed to create shop" }, { status: 500 });
	}
}


