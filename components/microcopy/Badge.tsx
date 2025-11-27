export default function Badge({ children }: { children: React.ReactNode }) {
	return <span className="inline-flex items-center rounded-full bg-[--color-secondary] px-2.5 py-1 text-xs font-semibold text-[--color-darktext]">{children}</span>;
}


