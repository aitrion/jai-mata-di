import { NextRequest, NextResponse } from "next/server";
import { getUserByEmail, verifyPassword } from "@/lib/db/users";
import { sessionCookies } from "@/lib/auth/session";
import { email as asEmail, str } from "@/lib/validate";

export async function POST(req: NextRequest) {
	try {
		const body = await req.json().catch(() => null);
		const email = asEmail(body?.email);
		const password = str(body?.password, { min: 1, max: 200 });
		if (!email || !password) {
			return NextResponse.json({ error: "Enter your email and password" }, { status: 400 });
		}

		let user;
		try {
			user = await verifyPassword(email, password);
		} catch (dbError) {
			console.error("Database error during login:", dbError);
			return NextResponse.json({ error: "We couldn't reach the server. Please try again in a moment." }, { status: 503 });
		}

		if (!user) {
			// A login the admin made for a shop has no password yet: point the customer to "Forgot password".
			if ((await getUserByEmail(email).catch(() => null))?.needsPassword) {
				return NextResponse.json(
					{ error: "Your shop's account is ready, but no password is set yet. Tap \"Forgot password\", get a code at this email and set your password.", needsPassword: true },
					{ status: 401 },
				);
			}
			return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
		}

		const headers = new Headers();
		for (const c of sessionCookies(user)) headers.append("Set-Cookie", c);

		return NextResponse.json({ ok: true, role: user.role, email: user.email, name: user.name }, { status: 200, headers });
	} catch (error) {
		console.error("Login error:", error);
		return NextResponse.json({ error: "Internal server error" }, { status: 500 });
	}
}
