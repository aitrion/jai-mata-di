/**
 * Shown the moment an admin page is opened (after login, or a click on "Dashboard") while the
 * server loads its data, so the click responds at once instead of waiting on the database.
 */
export default function AdminLoading() {
	return (
		<div className="max-w-wrap container-px py-5 sm:py-8" role="status" aria-live="polite">
			<span className="sr-only">Loading…</span>
			<div className="space-y-4 sm:space-y-6" aria-hidden>
				{/* Header banner */}
				<div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-primary via-[#0b8bc8] to-secondary p-5 sm:p-7 lg:p-8">
					<div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
						<div className="flex items-center gap-3">
							<span className="h-6 w-6 animate-spin rounded-full border-[3px] border-white/30 border-t-white" />
							<p className="text-lg font-semibold text-white">Opening…</p>
						</div>
						<div className="h-24 w-full animate-pulse rounded-2xl bg-white/15 md:w-68 lg:w-[20rem]" />
					</div>
				</div>

				{/* Stat cards */}
				<div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
					{Array.from({ length: 4 }, (_, i) => (
						<div key={i} className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-white p-4 sm:h-28">
							<div className="h-3 w-1/2 rounded bg-slate-200" />
							<div className="mt-4 h-6 w-3/4 rounded bg-slate-200" />
						</div>
					))}
				</div>

				{/* Main panels */}
				<div className="grid gap-4 lg:grid-cols-3">
					<div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white lg:col-span-2" />
					<div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
				</div>
			</div>
		</div>
	);
}
