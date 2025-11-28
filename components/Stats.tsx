type Stat = { label: string; value: string; hint?: string };

export default function Stats({ items }: { items: Stat[] }) {
	return (
		<div className="grid gap-4 sm:grid-cols-3">
			{items.map((s) => (
				<div key={s.label} className="card p-6">
					<div className="text-2xl font-semibold text-[--color-darktext]">{s.value}</div>
					<div className="mt-1 text-sm text-[--color-muted]">{s.label}</div>
					{s.hint ? <div className="mt-2 text-xs text-[--color-muted]">{s.hint}</div> : null}
				</div>
			))}
		</div>
	);
}


