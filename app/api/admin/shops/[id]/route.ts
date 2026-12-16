import { NextRequest, NextResponse } from "next/server";
import { getShopById, updateShop, deleteShop } from "@/lib/db/shops";
import { requireAdmin } from "../../_guard";
import { email as asEmail, gstin, phone, str } from "@/lib/validate";
import { applyShopLogin, isDuplicateEmail, planShopLogin } from "@/lib/db/shopLogin";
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

		const fail = (error: string) => NextResponse.json({ error }, { status: 400 });
		for (const [key, max] of [["name", 160], ["owner_name", 120], ["address", 500]] as const) {
			if (body[key] === undefined) continue;
			const v = str(body[key], { max });
			if (!v) return fail("Shop name, owner name and address can't be empty");
			updates[key] = v;
		}
		if (body.phone !== undefined) {
			const v = phone(body.phone);
			if (!v) return fail("Enter a valid 10-digit phone number");
			updates.phone = v;
		}
		if (body.gst_number !== undefined) {
			const v = gstin(body.gst_number);
			if (v === null) return fail("GSTIN should be 15 characters, e.g. 10ABCDE1234F1Z5");
			updates.gst_number = v || undefined;
		}

		// The login email: only when the form sends it, so other callers that leave it out change nothing.
		let loginCreated = false;
		if (body.email !== undefined) {
			const raw = typeof body.email === "string" ? body.email.trim() : "";
			const loginEmail = raw ? asEmail(raw) : "";
			if (loginEmail === null) return fail("Enter a valid email, e.g. name@gmail.com, or leave it empty");

			const existing = await getShopById(id);
			if (!existing) return NextResponse.json({ error: "Shop not found" }, { status: 404 });
			const plan = await planShopLogin(loginEmail, existing);
			if ("error" in plan) return NextResponse.json({ error: plan.error }, { status: plan.status });

			const login = await applyShopLogin(plan, { name: updates.name ?? existing.name, phone: updates.phone ?? existing.phone });
			updates.userId = login.userId;
			updates.email = login.email;
			loginCreated = login.created;
		}

		const updatedShop = await updateShop(id, updates);

		if (!updatedShop) {
			return NextResponse.json({ error: "Shop not found" }, { status: 404 });
		}

		return Response.json({ ...updatedShop, loginCreated });
	} catch (error) {
		if (isDuplicateEmail(error)) return NextResponse.json({ error: "That email is already used by another login. Use a different email." }, { status: 409 });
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
