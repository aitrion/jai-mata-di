"use client";

import { Component, ErrorInfo, ReactNode } from "react";
import Link from "next/link";

interface Props {
	children: ReactNode;
	fallback?: ReactNode;
}

interface State {
	hasError: boolean;
	error?: Error;
}

export default class ErrorBoundary extends Component<Props, State> {
	constructor(props: Props) {
		super(props);
		this.state = { hasError: false };
	}

	static getDerivedStateFromError(error: Error): State {
		return { hasError: true, error };
	}

	componentDidCatch(error: Error, errorInfo: ErrorInfo) {
		console.error("Error caught by boundary:", error, errorInfo);
	}

	render() {
		if (this.state.hasError) {
			if (this.props.fallback) {
				return this.props.fallback;
			}

			return (
				<div className="min-h-screen flex items-center justify-center bg-[--background] p-4">
					<div className="max-w-md w-full card p-8 text-center">
						<div className="text-6xl mb-4">⚠️</div>
						<h1 className="text-2xl font-bold text-[--color-darktext] mb-4">
							Something went wrong
						</h1>
						<p className="text-[--color-muted] mb-6 leading-relaxed">
							We encountered an unexpected error. Please try refreshing the page or contact us if the problem persists.
						</p>
						{this.state.error && process.env.NODE_ENV === "development" && (
							<div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-left">
								<p className="text-xs text-red-800 font-mono break-all">
									{this.state.error.message}
								</p>
							</div>
						)}
						<div className="flex flex-wrap justify-center gap-3">
							<button
								onClick={() => window.location.reload()}
								className="btn btn-primary"
							>
								Refresh Page
							</button>
							<Link href="/" className="btn btn-outline">
								Go Home
							</Link>
							<Link href="/contact" className="btn btn-ghost">
								Contact Support
							</Link>
						</div>
					</div>
				</div>
			);
		}

		return this.props.children;
	}
}

