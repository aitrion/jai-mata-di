/**
 * Error state component for dashboard
 */
interface DashboardErrorProps {
	onRetry: () => void;
}

export default function DashboardError({ onRetry }: DashboardErrorProps) {
	return (
		<div className="card p-8 text-center border-2 border-red-300 bg-red-50">
			<svg className="w-12 h-12 text-red-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
			</svg>
			<p className="text-lg font-semibold text-black mb-2">Failed to load dashboard data</p>
			<p className="text-sm text-black mb-4">Please refresh the page or try again later.</p>
			<button onClick={onRetry} className="btn btn-primary">
				Retry
			</button>
		</div>
	);
}

