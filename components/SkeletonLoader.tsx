"use client";

export function ProductCardSkeleton() {
	return (
		<div className="card overflow-hidden h-full flex flex-col animate-pulse">
			<div className="relative overflow-hidden bg-[--surface-2] aspect-[4/3]">
				<div className="h-full w-full bg-gradient-to-br from-[--surface-2] to-[--border-light]"></div>
			</div>
			<div className="p-4 sm:p-5 flex-1 flex flex-col">
				<div className="h-5 bg-[--surface-2] rounded mb-2 w-3/4"></div>
				<div className="h-4 bg-[--surface-2] rounded mb-3 w-1/2"></div>
				<div className="flex items-center justify-between gap-2 mt-auto">
					<div className="h-6 bg-[--surface-2] rounded w-24"></div>
					<div className="h-8 bg-[--surface-2] rounded w-24"></div>
				</div>
			</div>
		</div>
	);
}

export function CardSkeleton() {
	return (
		<div className="card p-6 animate-pulse">
			<div className="h-6 bg-[--surface-2] rounded mb-4 w-2/3"></div>
			<div className="space-y-3">
				<div className="h-4 bg-[--surface-2] rounded w-full"></div>
				<div className="h-4 bg-[--surface-2] rounded w-5/6"></div>
				<div className="h-4 bg-[--surface-2] rounded w-4/6"></div>
			</div>
		</div>
	);
}

