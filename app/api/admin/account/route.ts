import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { getAdminUser } from "@/lib/auth/session";
import { getUserByEmail, updateUser } from "@/lib/db/users";
import { createOTP, OTPRateLimitError, verifyOTP } from "@/lib/db/otp";
import { sendOTPEmail } from "@/lib/email";
import { bad, email as asEmail, phone as asPhone, str } from "@/lib/validate";

/** The admin's own login: name, email and phone (both can be used to log in). */
export async function GET() {
	const admin = await getAdminUser();
	if (!admin) return Response.json({ error: "Unauthorized" }, { status: 401 });
	return Response.json({ name: admin.name ?? "", email: admin.email, phone: admin.phone ?? "" });
}

/**
 * Saves the admin's name, login email and login phone. Needs the current password.
 * A new email is confirmed first: without `code` a 6-digit code is sent to the new address and
 * the answer is { needsCode: true }; the same request again with `code` saves everything.
 */
export async function PUT(req: NextRequest) {
	const admin = await getAdminUser();
	if (!admin) return Response.json({ error: "Unauthorized" }, { status: 401 });
	try {
		const body = await req.json().catch(() => null);
		const name = str(body?.name ?? "", { min: 0, max: 120 });
		const email = asEmail(body?.email);
		const phone = body?.phone ? asPhone(body.phone) : "";
		const current = str(body?.currentPassword, { min: 1, max: 200 });
		const code = typeof body?.code === "string" ? body.code.trim() : "";

		if (name === null) return bad("The name is too long");
		if (!email) return bad("Enter a valid email address");
		if (phone === null) return bad("Enter a valid 10-digit phone number, or leave it empty");
		if (!current || !(await bcrypt.compare(current, admin.password))) return bad("Your current password is not correct");

		const emailChanged = email !== admin.email;
		if (emailChanged) {
			if (await getUserByEmail(email)) return bad("That email is already used by another login", 409);
			if (!code) {
				const otp = await createOTP(email, "verify");
				if (process.env.APP_EMAIL_ID && process.env.APP_EMAIL_PWD) {
					try {
						await sendOTPEmail(email, otp, "email");
					} catch (emailError) {
						console.error("Email send error:", emailError);
						return bad("Couldn't send the code to the new email. Check the address and try again.", 500);
					}
				}
				return Response.json({
					needsCode: true,
					email,
					// In development, return the code for testing
					...(process.env.NODE_ENV === "development" && { otp }),
				});
			}
			if (!(await verifyOTP(email, code, "verify"))) return bad("The code is wrong or has expired. Ask for a new one.");
		}

		const updated = await updateUser(admin.id, { name, email, phone, ...(emailChanged ? { emailVerified: true } : {}) });
		if (!updated) return bad("Couldn't save your login details. Please try again.", 500);
		return Response.json({ ok: true, name: updated.name ?? "", email: updated.email, phone: updated.phone ?? "" });
	} catch (error) {
		if (error instanceof OTPRateLimitError) return bad(error.message, 429);
		if ((error as { code?: number })?.code === 11000) return bad("That email is already used by another login", 409);
		console.error("Admin account update error:", error);
		return bad("Couldn't save your login details. Please try again.", 500);
	}
}
