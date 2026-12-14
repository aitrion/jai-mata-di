import { NextRequest } from "next/server";
import { requireCustomer } from "../_guard";
import { updateShop } from "@/lib/db/shops";
import { updateUser } from "@/lib/db/users";
import { bad, gstin, phone, str } from "@/lib/validate";

/** The customer updates their own shop details. Email is the login and is not changed here. */
export async function PUT(req: NextRequest) {
	try {
		const me = await requireCustomer();
		if (me instanceof Response) return me;

		const body = await req.json().catch(() => null);
		const name = str(body?.name, { min: 2, max: 160 });
		const owner_name = str(body?.owner_name, { min: 2, max: 120 });
		const tel = phone(body?.phone);
		const address = str(body?.address, { min: 3, max: 500 });
		const gst = gstin(body?.gst_number);
		if (!name) return bad("Enter your shop name");
		if (!owner_name) return bad("Enter the owner's name");
		if (!tel) return bad("Enter a valid 10-digit phone number");
		if (!address) return bad("Enter your shop address");
		if (gst === null) return bad("GSTIN should be 15 characters, e.g. 10ABCDE1234F1Z5");

		const shop = await updateShop(me.shop.id, { name, owner_name, phone: tel, address, gst_number: gst || undefined });
		await updateUser(me.user.id, { name, phone: tel });
		return Response.json({ ok: true, shop });
	} catch (error) {
		console.error("Profile update error:", error);
		return bad("Couldn't save your profile. Please try again.", 500);
	}
}
