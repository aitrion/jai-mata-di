"use client";

import { setLang, useLang, type Lang } from "@/lib/i18n-client";

const OPTIONS: { lang: Lang; short: string; name: string }[] = [
	{ lang: "en", short: "EN", name: "English" },
	{ lang: "hi", short: "हिं", name: "हिन्दी" },
];

/**
 * EN | हिं switch. The white thumb and the active colour are positioned by CSS from
 * html[data-lang] (see .lang-toggle in globals.css), so they are right on the very first paint.
 */
export default function LanguageToggle({ className = "" }: { className?: string }) {
	const lang = useLang();
	return (
		<div role="group" aria-label="Language / भाषा" className={`lang-toggle ${className}`}>
			<span className="lang-thumb" aria-hidden />
			{OPTIONS.map((o) => (
				<button
					key={o.lang}
					type="button"
					data-opt={o.lang}
					onClick={() => lang !== o.lang && setLang(o.lang)}
					aria-pressed={lang === o.lang}
					title={o.name}
					lang={o.lang}
				>
					<span aria-hidden>{o.short}</span>
					<span className="sr-only">{o.name}</span>
				</button>
			))}
		</div>
	);
}
