import { NextRequest, NextResponse } from "next/server";
import { verifyPassword } from "@/lib/db/users";

export async function POST(req: NextRequest) {
	try {
		const { email, password } = await req.json();

		if (!email || !password) {
			return NextResponse.json({ error: "Missing credentials" }, { status: 400 });
		}

		let user;
		try {
			user = await verifyPassword(email, password);
		} catch (dbError) {
			console.error("Database error during login:", dbError);
			return NextResponse.json(
				{ 
					error: "Database connection failed. Please check your MongoDB configuration or contact support." 
				}, 
				{ status: 503 }
			);
		}

		if (!user) {
			return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
		}

		// Set cookie with user ID and role
		const isProduction = process.env.NODE_ENV === "production";
		const secureFlag = isProduction ? "Secure; " : "";
		const headers = new Headers();
		headers.append(
			"Set-Cookie",
			`userId=${user.id}; Path=/; HttpOnly; SameSite=Lax; ${secureFlag}Max-Age=${60 * 60 * 24 * 7}` // 7 days
		);
		headers.append(
			"Set-Cookie",
			`role=${user.role}; Path=/; HttpOnly; SameSite=Lax; ${secureFlag}Max-Age=${60 * 60 * 24 * 7}`
		);

		return NextResponse.json(
			{
				ok: true,
				role: user.role,
				userId: user.id,
				email: user.email,
				name: user.name,
			},
			{ status: 200, headers }
		);
	} catch (error) {
		console.error("Login error:", error);
		return NextResponse.json({ error: "Internal server error" }, { status: 500 });
	}
}

