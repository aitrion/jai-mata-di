import type { ReactNode } from "react";
import { EnglishOnly } from "@/lib/i18n-client";

/** The business dashboard stays in English whichever language the site is set to. */
export default function AdminLayout({ children }: { children: ReactNode }) {
	return <EnglishOnly>{children}</EnglishOnly>;
}
