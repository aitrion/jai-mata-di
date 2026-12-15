export default function Chip({ children }: { children: React.ReactNode }) {
	return <span className="inline-flex items-center rounded-md border border-border-light bg-surface px-2.5 py-1 text-xs text-darktext">{children}</span>;
}


