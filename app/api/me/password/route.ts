import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { requireCustomer } from "../_guard";
import { verifyOTP } from "@/lib/db/otp";
import { updateUser } from "@/lib/db/users";
import { sessionCookies } from "@/lib/auth/session";
import { bad, str } from "@/lib/validate";

/**
 * Step 2 of changing the password: current password + emailed code + new password.
 * Changing the password signs out every other device; this one gets a fresh session cookie.
 */
export async function POST(req: NextRequest) {
	try {
		const me = await requireCustomer();
		if (me instanceof Response) return me;

		const body = await req.json().catch(() => null);
		const current = str(body?.currentPassword, { min: 1, max: 200 });
		const next = str(body?.newPassword, { min: 1, max: 200 });
		const code = typeof body?.code === "string" ? body.code.trim() : "";

		if (!current || !(await bcrypt.compare(current, me.user.password))) return bad("Your current password is not correct");
		if (!next || next.length < 6) return bad("The new password must be at least 6 characters long");
		if (next === current) return bad("The new password must be different from the current one");
		if (!(await verifyOTP(me.user.email, code, "change"))) return bad("The code is wrong or has expired. Ask for a new one.");

		const updated = await updateUser(me.user.id, { password: next });
		if (!updated) return bad("Couldn't change the password. Please try again.", 500);

		const res = NextResponse.json({ ok: true, message: "Password changed" });
		for (const c of sessionCookies(updated)) res.headers.append("Set-Cookie", c);
		return res;
	} catch (error) {
		console.error("Change password error:", error);
		return bad("Couldn't change the password. Please try again.", 500);
	}
}
