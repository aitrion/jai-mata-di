"use client";

import { createContext, createElement, useContext, useSyncExternalStore, type ReactNode } from "react";
import { LANG_COOKIE, LANG_EVENT, type Lang } from "./i18n";

export { tr, type Lang } from "./i18n";

/** The language currently shown (browser only; "en" on the server). */
export function getLang(): Lang {
	if (typeof document === "undefined") return "en";
	return document.documentElement.getAttribute("data-lang") === "hi" ? "hi" : "en";
}

/** Switches the whole page at once and remembers the choice for a year. */
export function setLang(lang: Lang) {
	const html = document.documentElement;
	if (lang === "hi") html.setAttribute("data-lang", "hi");
	else html.removeAttribute("data-lang");
	html.lang = lang;
	document.cookie = `${LANG_COOKIE}=${lang}; Path=/; Max-Age=${60 * 60 * 24 * 365}; SameSite=Lax`;
	window.dispatchEvent(new Event(LANG_EVENT));
}

function subscribe(onChange: () => void) {
	window.addEventListener(LANG_EVENT, onChange);
	return () => window.removeEventListener(LANG_EVENT, onChange);
}

/**
 * The current language, for client components that need it in code: placeholders, aria-labels,
 * <option> text, toast messages. For text on screen prefer <T>, which never flashes.
 */
export function useLang(): Lang {
	const forced = useContext(ForcedLang);
	const chosen = useSyncExternalStore<Lang>(subscribe, getLang, () => "en");
	return forced ?? chosen;
}

const ForcedLang = createContext<Lang | null>(null);

/**
 * Keeps everything inside in English whatever the visitor picked (used for the admin area).
 * The data attribute does it for <T>; the context does it for useLang().
 */
export function EnglishOnly({ children }: { children: ReactNode }) {
	return createElement("div", { "data-lang-scope": "en", lang: "en" }, createElement(ForcedLang.Provider, { value: "en" }, children));
}
