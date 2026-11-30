import React, { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ showFallback?: boolean }> = ({ showFallback = false }) => {
    const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
    const [showGuideModal, setShowGuideModal] = useState(false);

    if (isInstalled) {
        return null;
    }

    if (isInstallable) {
        return (
            <button
                type="button"
                onClick={install}
                className="inline-flex items-center gap-1.5 rounded-full bg-brand-dark px-3.5 py-2 text-xs font-semibold text-white hover:bg-gray-800 transition-colors whitespace-nowrap shrink-0"
            >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Install App
            </button>
        );
    }

    if (isIOS || showFallback) {
        return (
            <>
                <button
                    type="button"
                    onClick={() => setShowGuideModal(true)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-gray-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-brand-dark hover:bg-gray-50 transition-colors whitespace-nowrap shrink-0"
                >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    {isIOS ? 'Install on iOS' : 'Get App'}
                </button>

                {showGuideModal && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
                        onClick={() => setShowGuideModal(false)}
                        role="dialog"
                        aria-modal="true"
                    >
                        <div
                            className="w-full max-w-sm rounded-xl bg-white p-6 shadow-2xl text-left"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <h3
                                className="text-xl font-bold text-brand-dark"
                                style={{ fontFamily: "'Playfair Display', serif" }}
                            >
                                Install Go Kitchen App
                            </h3>
                            {isIOS ? (
                                <ol className="mt-3 space-y-2 text-sm text-gray-600 list-decimal list-inside">
                                    <li>
                                        Open this page in <strong>Safari</strong> and tap the <strong>Share</strong> button.
                                    </li>
                                    <li>
                                        Scroll down and tap <strong>Add to Home Screen</strong>.
                                    </li>
                                    <li>
                                        Tap <strong>Add</strong> to launch Go Kitchen as a standalone app.
                                    </li>
                                </ol>
                            ) : (
                                <ol className="mt-3 space-y-2 text-sm text-gray-600 list-decimal list-inside">
                                    <li>
                                        Open the app directly in Chrome, Edge, or Android Chrome (outside preview frames).
                                    </li>
                                    <li>
                                        Click the <strong>Install</strong> icon in the address bar or browser menu (<strong>Install Go Kitchen</strong>).
                                    </li>
                                </ol>
                            )}
                            <button
                                type="button"
                                onClick={() => setShowGuideModal(false)}
                                className="mt-5 w-full rounded-lg bg-brand-primary py-2.5 text-sm font-semibold text-white hover:bg-amber-600 transition-colors"
                            >
                                Got it
                            </button>
                        </div>
                    </div>
                )}
            </>
        );
    }

    return null;
};
