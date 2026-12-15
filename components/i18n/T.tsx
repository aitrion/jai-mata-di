import type { ReactNode } from "react";

/**
 * Text in English and Hindi. Both are rendered; CSS shows the one for the chosen language
 * (html[data-lang]), so it works in server and client components alike and never flashes.
 *
 *   <T en="Our products" hi="हमारे उत्पाद" />
 *   <T en={<>Call <b>now</b></>} hi={<>अभी <b>कॉल करें</b></>} />
 *
 * Use it for visible text only. Attributes (placeholder, aria-label, alt, title) and <option>
 * text can't hold elements: use useLang() + tr() from lib/i18n-client for those.
 */
export function T({ en, hi }: { en: ReactNode; hi: ReactNode }) {
	return (
		<>
			<span data-l="en">{en}</span>
			<span data-l="hi" lang="hi">
				{hi}
			</span>
		</>
	);
}
