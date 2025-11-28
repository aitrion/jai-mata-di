"use client";

import { createContext, useContext, useState, useCallback, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";

type ToastMessage = { id: number; text: string };

const ToastCtx = createContext<{ notify: (text: string) => void } | null>(null);

export function useToast() {
	const ctx = useContext(ToastCtx);
	if (!ctx) throw new Error("useToast must be used within <ToastProvider/>");
	return ctx;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
	const [items, setItems] = useState<ToastMessage[]>([]);
	const counterRef = useRef(0);
	const notify = useCallback((text: string) => {
		// Use incrementing counter to ensure unique IDs
		const id = ++counterRef.current;
		setItems((prev) => [...prev, { id, text }]);
		setTimeout(() => setItems((prev) => prev.filter((t) => t.id !== id)), 2400);
	}, []);
	return (
		<ToastCtx.Provider value={{ notify }}>
			{children}
			<div className="pointer-events-none fixed right-4 top-4 z-[60] space-y-2" role="status" aria-live="polite">
				<AnimatePresence initial={false}>
					{items.map((t) => (
						<motion.div
							key={t.id}
							initial={{ opacity: 0, y: -20, scale: 0.95 }}
							animate={{ opacity: 1, y: 0, scale: 1 }}
							exit={{ opacity: 0, y: -20, scale: 0.95 }}
							transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
							className="pointer-events-auto rounded-xl border-2 border-[--border-light] bg-white px-5 py-3 text-sm font-medium text-[--color-darktext] shadow-xl backdrop-blur-sm"
						>
							<div className="flex items-center gap-2">
								<svg className="w-5 h-5 text-[--color-success] flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
									<path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
								</svg>
								<span>{t.text}</span>
							</div>
						</motion.div>
					))}
				</AnimatePresence>
			</div>
		</ToastCtx.Provider>
	);
}


