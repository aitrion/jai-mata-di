export default function Loading() {
	return (
		<div className="max-w-wrap container-px py-10" aria-busy="true" aria-live="polite">
			<div className="h-8 w-40 animate-pulse rounded bg-[--surface-2]" aria-hidden="true" />

			<div className="mt-6 grid gap-4 sm:grid-cols-[1fr_200px_200px]" aria-hidden="true">
				<div className="h-11 animate-pulse rounded bg-[--surface-2]" />
				<div className="h-11 animate-pulse rounded bg-[--surface-2]" />
				<div className="h-11 animate-pulse rounded bg-[--surface-2]" />
			</div>

			<div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
				{Array.from({ length: 6 }).map((_, i) => (
					<div key={i} className="card overflow-hidden">
						<div className="h-40 w-full animate-pulse bg-[--surface-2]" />
						<div className="space-y-2 p-4">
							<div className="h-5 w-2/3 animate-pulse rounded bg-[--surface-2]" />
							<div className="h-4 w-1/2 animate-pulse rounded bg-[--surface-2]" />
							<div className="h-6 w-24 animate-pulse rounded bg-[--surface-2]" />
						</div>
					</div>
				))}
			</div>
		</div>
	);
}


