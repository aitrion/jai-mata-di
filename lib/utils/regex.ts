/** Escapes user text so it matches literally inside a RegExp / MongoDB $regex. */
export function escapeRegex(text: string): string {
	return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** "foo bar" -> "foo|bar", with each term escaped (matches any term). */
export function anyTermPattern(search: string): string {
	return search.trim().toLowerCase().split(/\s+/).filter(Boolean).map(escapeRegex).join("|");
}
