import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
	try {
		const { email, password } = (await req.json()) as { email?: string; password?: string };
		if (!email || !password) return Response.json({ error: "Missing credentials" }, { status: 400 });
		// Very basic mock: one admin credential
		const isAdmin = email === "admin@demo.com" && password === "demo123";
		const isProduction = process.env.NODE_ENV === "production";
		const secureFlag = isProduction ? "Secure; " : "";
		const headers = new Headers();
		headers.append(
			"Set-Cookie",
			`role=${isAdmin ? "admin" : "user"}; Path=/; HttpOnly; SameSite=Lax; ${secureFlag}Max-Age=${60 * 60 * 12}`,
		);
		return new Response(JSON.stringify({ ok: true, role: isAdmin ? "admin" : "user" }), { status: 200, headers });
	} catch {
		return Response.json({ error: "Bad Request" }, { status: 400 });
	}
}


