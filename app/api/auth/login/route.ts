import { NextRequest, NextResponse } from "next/server";
import { verifyLogin, type LoginResult } from "@/lib/db/users";
import { sessionCookies } from "@/lib/auth/session";
import { email as asEmail, phone as asPhone, str } from "@/lib/validate";

/**
 * Log in with an email or a phone number, and the password. Works the same for the admin and for
 * shops. `identifier` is what was typed; older pages send `email`.
 */
export async function POST(req: NextRequest) {
	try {
		const body = await req.json().catch(() => null);
		const typed = typeof body?.identifier === "string" ? body.identifier : body?.email;
		const password = str(body?.password, { min: 1, max: 200 });
		const isEmail = typeof typed === "string" && typed.includes("@");
		const email = isEmail ? asEmail(typed) : null;
		const phone = !isEmail ? asPhone(typed) : null;
		if ((!email && !phone) || !password) {
			return NextResponse.json({ error: "Enter your email or 10-digit phone number, and your password" }, { status: 400 });
		}

		let result: LoginResult;
		try {
			result = await verifyLogin(email ? { email } : { phone: phone! }, password);
		} catch (dbError) {
			console.error("Database error during login:", dbError);
			return NextResponse.json({ error: "We couldn't reach the server. Please try again in a moment." }, { status: 503 });
		}

		if ("error" in result) {
			if (result.error === "needs-password") {
				// A login the admin made for a shop has no password yet: point the customer to "Forgot password".
				return NextResponse.json(
					{
						error: email
							? "Your shop's account is ready, but no password is set yet. Tap \"Forgot password\", get a code at this email and set your password."
							: "Your shop's account is ready, but no password is set yet. Tap \"Forgot password\" and enter your email address to get a code.",
						needsPassword: true,
					},
					{ status: 401 },
				);
			}
			if (result.error === "ambiguous") {
				return NextResponse.json({ error: "This phone number is used by more than one account. Please log in with your email address." }, { status: 409 });
			}
			return NextResponse.json({ error: "Wrong email/phone number or password" }, { status: 401 });
		}

		const { user } = result;
		const headers = new Headers();
		for (const c of sessionCookies(user)) headers.append("Set-Cookie", c);

		return NextResponse.json({ ok: true, role: user.role, email: user.email, name: user.name }, { status: 200, headers });
	} catch (error) {
		console.error("Login error:", error);
		return NextResponse.json({ error: "Internal server error" }, { status: 500 });
	}
}
