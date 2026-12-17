import type { ReactNode } from "react";

/**
 * Phone view of an admin list: one card per row, with every detail and button visible.
 * Shown below 768px; from 768px up, the page's table is shown instead (wrap it in `hidden md:block`).
 * On a phone a wide table hid its last columns (status, totals, Edit / Delete) off to the right.
 */
export function MobileList({ label, children }: { label: string; children: ReactNode }) {
	return (
		<ul className="space-y-3 md:hidden" aria-label={label}>
			{children}
		</ul>
	);
}

/** One row as a card: title (and an optional badge on the right), details, then the buttons. */
export function MobileCard({ title, subtitle, badge, children, actions }: { title: ReactNode; subtitle?: ReactNode; badge?: ReactNode; children?: ReactNode; actions?: ReactNode }) {
	return (
		<li className="card p-4">
			<div className="flex items-start justify-between gap-3">
				<div className="min-w-0">
					<p className="break-words font-semibold leading-snug text-darktext">{title}</p>
					{subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
				</div>
				{badge && <div className="shrink-0">{badge}</div>}
			</div>
			{children && <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">{children}</dl>}
			{actions && <div className="mt-4 flex flex-wrap gap-2 border-t border-border-light pt-3">{actions}</div>}
		</li>
	);
}

/** A label and its value inside a card. `wide` takes the whole row. */
export function CardDetail({ label, children, wide = false }: { label: string; children: ReactNode; wide?: boolean }) {
	return (
		<div className={`min-w-0 ${wide ? "col-span-2" : ""}`}>
			<dt className="text-xs text-muted">{label}</dt>
			<dd className="mt-0.5 break-words font-medium text-darktext">{children}</dd>
		</div>
	);
}

/** Button style for card actions: at least 40px tall, easy to tap. */
export const cardAction =
	"inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-border-light bg-white px-3.5 text-sm font-semibold text-primary transition-colors hover:bg-surface-2";
export const cardActionDanger =
	"inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white px-3.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50";
export const cardActionPrimary =
	"inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-primary px-3.5 text-sm font-semibold text-white transition hover:opacity-90";
