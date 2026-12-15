"use client";

import { Component, ErrorInfo, ReactNode } from "react";
import Link from "next/link";
import { T } from "@/components/i18n/T";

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
				<div className="min-h-screen flex items-center justify-center bg-(--background) p-4">
					<div className="max-w-md w-full card p-8 text-center">
						<div className="text-6xl mb-4">⚠️</div>
						<h1 className="text-2xl font-bold text-(--color-darktext) mb-4">
							<T en="Something went wrong" hi="कुछ गड़बड़ हो गई" />
						</h1>
						<p className="text-(--color-muted) mb-6 leading-relaxed">
							<T en="We encountered an unexpected error. Please try refreshing the page or contact us if the problem persists." hi="अचानक कोई गड़बड़ हो गई। कृपया पेज रिफ़्रेश करें, या दिक्कत बनी रहे तो हमसे संपर्क करें।" />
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
								<T en="Refresh Page" hi="पेज रिफ़्रेश करें" />
							</button>
							<Link href="/" className="btn btn-outline">
								<T en="Go Home" hi="होम पर जाएँ" />
							</Link>
							<Link href="/contact" className="btn btn-ghost">
								<T en="Contact Support" hi="मदद के लिए संपर्क करें" />
							</Link>
						</div>
					</div>
				</div>
			);
		}

		return this.props.children;
	}
}

