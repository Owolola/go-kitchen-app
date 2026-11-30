import React from 'react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
    const isOnline = useOnlineStatus();

    if (isOnline) return null;

    return (
        <div
            role="status"
            className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg bg-brand-dark px-3.5 py-2 text-xs font-medium text-white shadow-lg border border-amber-400/50"
        >
            <svg className="w-4 h-4 text-amber-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 5.636a9 9 0 010 12.728m-3.536-3.536a4 4 0 010-5.656M6.343 6.343a9 9 0 000 12.728M9.879 9.879a4 4 0 000 5.656M3 3l18 18" />
            </svg>
            <span>Offline Mode — Viewing cached menu</span>
        </div>
    );
};
