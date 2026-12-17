import { NextRequest } from "next/server";
import { requireCustomer } from "../../_guard";
import { sendPasswordChangeCode } from "@/lib/auth/passwordChange";

/** Step 1 of changing the password: check the current password, then email a 6-digit code. */
export async function POST(req: NextRequest) {
	const me = await requireCustomer();
	if (me instanceof Response) return me;
	return sendPasswordChangeCode(me.user, await req.json().catch(() => null));
}
