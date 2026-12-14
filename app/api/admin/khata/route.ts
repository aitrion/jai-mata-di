import { NextRequest } from "next/server";
import { getAdminUser } from "@/lib/auth/session";
import { createKhataEntry } from "@/lib/db/khata";
import { getShopById } from "@/lib/db/shops";
import { bad } from "@/lib/validate";
import { parseKhataEntry } from "./parse";

/** Admin adds an amount due or a payment received to a shop's khata. The shop sees it read-only. */
export async function POST(req: NextRequest) {
	try {
		const admin = await getAdminUser();
		if (!admin) return bad("Unauthorized", 401);

		const body = await req.json().catch(() => null);
		const shopId = typeof body?.shopId === "string" ? body.shopId : "";
		if (!shopId || !(await getShopById(shopId))) return bad("Shop not found", 404);

		const parsed = parseKhataEntry(body);
		if (!parsed.ok) return bad(parsed.error);

		const entry = await createKhataEntry({ shopId, ...parsed.value, createdBy: admin.id });
		return Response.json(entry, { status: 201 });
	} catch (error) {
		console.error("Add khata entry error:", error);
		return bad("Couldn't save the entry. Please try again.", 500);
	}
}
