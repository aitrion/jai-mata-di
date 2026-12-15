/**
 * English / Hindi for the public site and the customer dashboard.
 *
 * How it works: every translated text is in the page in both languages (see <T>), and the
 * `data-lang` attribute on <html> decides which one shows (CSS in globals.css). So switching is
 * instant, pages stay static (no server work per language), and a small script in <head> sets
 * the saved language before the first paint, so Hindi readers never see English flash first.
 * English is the default.
 *
 * This file is safe on the server. Browser-only helpers (useLang, setLang) are in lib/i18n-client.ts.
 */
export type Lang = "en" | "hi";

export const LANG_COOKIE = "jmd_lang";
/** Fired on window when the language changes (see lib/i18n-client.ts). */
export const LANG_EVENT = "jmd-lang-change";

/** Runs in <head> before the page paints: applies the saved language. Keep it tiny and safe. */
export const LANG_BOOT_SCRIPT = `try{if(/(?:^|; )${LANG_COOKIE}=hi(?:;|$)/.test(document.cookie)){var h=document.documentElement;h.setAttribute("data-lang","hi");h.lang="hi"}}catch(e){}`;

/** Picks the text for the language: tr(lang, "Search", "खोजें"). */
export function tr<V>(lang: Lang, en: V, hi: V): V {
	return lang === "hi" ? hi : en;
}
