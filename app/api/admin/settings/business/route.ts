import { NextRequest } from "next/server";
import { getAdminUser } from "@/lib/auth/session";
import { getBusinessProfile, saveBusinessProfile } from "@/lib/db/settings";
import { bad, email as asEmail, gstin as asGstin, phone as asPhone, str } from "@/lib/validate";

/** The business details printed on bills (Settings → Business details). */
export async function GET() {
	const admin = await getAdminUser();
	if (!admin) return Response.json({ error: "Unauthorized" }, { status: 401 });
	try {
		return Response.json(await getBusinessProfile());
	} catch (error) {
		console.error("Load business details error:", error);
		return bad("Couldn't load the business details.", 500);
	}
}

/** Saves them. Bills made from now on print them; bills already made keep their own copy. */
export async function PUT(req: NextRequest) {
	const admin = await getAdminUser();
	if (!admin) return Response.json({ error: "Unauthorized" }, { status: 401 });
	try {
		const body = await req.json().catch(() => null);
		const name = str(body?.name, { min: 2, max: 120 });
		const tagline = str(body?.tagline ?? "", { min: 0, max: 80 });
		const proprietor = str(body?.proprietor ?? "", { min: 0, max: 120 });
		const address = str(body?.address, { min: 3, max: 300 });
		const phone = asPhone(body?.phone);
		const email = body?.email ? asEmail(body.email) : "";
		const gstin = asGstin(body?.gstin);

		if (!name) return bad("Enter the business name");
		if (tagline === null || proprietor === null) return bad("The tagline or proprietor name is too long");
		if (!address) return bad("Enter the business address");
		if (!phone) return bad("Enter a valid 10-digit phone number");
		if (email === null) return bad("Enter a valid email address, or leave it empty");
		if (!gstin) return bad("Enter the GSTIN: 15 characters, e.g. 10ABCDE1234F1Z5");

		return Response.json(await saveBusinessProfile({ name, tagline, proprietor, address, phone, email, gstin }, admin.id));
	} catch (error) {
		console.error("Save business details error:", error);
		return bad("Couldn't save the business details. Please try again.", 500);
	}
}
