import { requireAdmin } from "../_guard";
import { email as asEmail, gstin, phone, str } from "@/lib/validate";
import { applyShopLogin, isDuplicateEmail, planShopLogin, undoCreatedLogin } from "@/lib/db/shopLogin";
import { listShops, listAllShops, createShop } from "@/lib/db/shops";
import { NextRequest, NextResponse } from "next/server";
import { Shop } from "@/lib/types";

export async function GET(req: NextRequest) {
	try {
	const guard = await requireAdmin();
	if (guard) return guard;

		const { searchParams } = new URL(req.url);
		// ?all=1: every shop in one list, for pickers such as the Orders page's shop menu and names.
		if (searchParams.get("all") === "1") {
			const items = await listAllShops();
			return Response.json({ items, totalCount: items.length, page: 1, pageSize: items.length, totalPages: 1 });
		}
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

		const body = await req.json().catch(() => null);
		const name = str(body?.name, { max: 160 });
		const owner = str(body?.owner_name, { max: 120 });
		const phoneS = phone(body?.phone);
		const address = str(body?.address, { max: 500 });
		const gst = gstin(body?.gst_number);
		const rawEmail = typeof body?.email === "string" ? body.email.trim() : "";
		const loginEmail = rawEmail ? asEmail(rawEmail) : "";
		if (!name || !owner || !address) {
			return NextResponse.json({ error: "Shop name, owner name and address are required" }, { status: 400 });
		}
		if (!phoneS) return NextResponse.json({ error: "Enter a valid 10-digit phone number" }, { status: 400 });
		if (gst === null) return NextResponse.json({ error: "GSTIN should be 15 characters, e.g. 10ABCDE1234F1Z5" }, { status: 400 });
		if (loginEmail === null) return NextResponse.json({ error: "Enter a valid email, e.g. name@gmail.com, or leave it empty" }, { status: 400 });

		// An email gives the shop a customer login (see lib/db/shopLogin.ts).
		const plan = await planShopLogin(loginEmail);
		if ("error" in plan) return NextResponse.json({ error: plan.error }, { status: plan.status });

		const shop: Omit<Shop, "id" | "joinedAt"> = {
			name,
			owner_name: owner,
			phone: phoneS,
			address,
			gst_number: gst || undefined,
		};

		const login = await applyShopLogin(plan, shop);
		try {
			const created = await createShop({ ...shop, ...(login.userId ? { userId: login.userId, email: login.email } : {}) });
			return Response.json({ ...created, loginCreated: login.created }, { status: 201 });
		} catch (error) {
			if (login.created && login.userId) await undoCreatedLogin(login.userId);
			throw error;
		}
	} catch (error) {
		if (isDuplicateEmail(error)) return NextResponse.json({ error: "That email is already used by another login. Use a different email." }, { status: 409 });
		console.error("Error creating shop:", error);
		return NextResponse.json({ error: "Failed to create shop" }, { status: 500 });
	}
}


