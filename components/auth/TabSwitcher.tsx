"use client";

import { T } from "@/components/i18n/T";

interface TabSwitcherProps {
	/** Current active tab */
	activeTab: "login" | "register";
	/** Callback when tab changes */
	onTabChange: (tab: "login" | "register") => void;
}

/**
 * Tab switcher component for login/register modes
 */
export default function TabSwitcher({ activeTab, onTabChange }: TabSwitcherProps) {
	return (
		<div className="relative flex border-b border-(--color-border-light) bg-(--surface-2)">
			<button
				type="button"
				className={`relative flex-1 px-6 py-4 text-sm font-semibold transition-all duration-300 ${
					activeTab === "login"
						? "text-(--color-primary)"
						: "text-(--color-muted) hover:text-(--color-darktext)"
				}`}
				onClick={() => onTabChange("login")}
			>
				<T en="Login" hi="लॉग इन" />
				{activeTab === "login" && (
					<span className="absolute bottom-0 left-0 right-0 h-0.5 bg-linear-to-r from-(--color-secondary) to-(--color-primary)" />
				)}
			</button>
			<button
				type="button"
				className={`relative flex-1 px-6 py-4 text-sm font-semibold transition-all duration-300 ${
					activeTab === "register"
						? "text-(--color-primary)"
						: "text-(--color-muted) hover:text-(--color-darktext)"
				}`}
				onClick={() => onTabChange("register")}
			>
				<T en="Register" hi="रजिस्टर करें" />
				{activeTab === "register" && (
					<span className="absolute bottom-0 left-0 right-0 h-0.5 bg-linear-to-r from-(--color-secondary) to-(--color-primary)" />
				)}
			</button>
		</div>
	);
}

