import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { requireCustomer } from "../../_guard";
import { createOTP, OTPRateLimitError } from "@/lib/db/otp";
import { sendOTPEmail } from "@/lib/email";
import { bad, str } from "@/lib/validate";

/** Step 1 of changing the password: check the current password, then email a 6-digit code. */
export async function POST(req: NextRequest) {
	try {
		const me = await requireCustomer();
		if (me instanceof Response) return me;

		const body = await req.json().catch(() => null);
		const current = str(body?.currentPassword, { min: 1, max: 200 });
		if (!current || !(await bcrypt.compare(current, me.user.password))) return bad("Your current password is not correct");

		const otp = await createOTP(me.user.email, "change");
		if (process.env.APP_EMAIL_ID && process.env.APP_EMAIL_PWD) {
			try {
				await sendOTPEmail(me.user.email, otp, "change");
			} catch (emailError) {
				console.error("Email send error:", emailError);
				return bad("Couldn't send the email. Please try again.", 500);
			}
		}

		return Response.json({
			ok: true,
			email: me.user.email,
			// In development, return the code for testing
			...(process.env.NODE_ENV === "development" && { otp }),
		});
	} catch (error) {
		if (error instanceof OTPRateLimitError) return bad(error.message, 429);
		console.error("Change password OTP error:", error);
		return bad("Something went wrong. Please try again.", 500);
	}
}
