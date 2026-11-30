import React, { useState } from 'react';
import ShoppingCartIcon from './icons/ShoppingCartIcon';
import CloseIcon from './icons/CloseIcon';
import { PWAInstallButton } from './PWAInstallButton';
import { Page, User } from '../types';

interface HeaderProps {
    cartItemCount: number;
    onCartClick: () => void;
    onNavigate: (page: Page) => void;
    currentPage: Page;
    currentUser: User | null;
    onSignInClick: () => void;
    onSignUpClick: () => void;
    onSignOut: () => void;
}

const Header: React.FC<HeaderProps> = ({
    cartItemCount,
    onCartClick,
    onNavigate,
    currentPage,
    currentUser,
    onSignInClick,
    onSignUpClick,
    onSignOut,
}) => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const navLinkClasses = 'text-gray-600 hover:text-brand-primary transition-colors whitespace-nowrap shrink-0';
    const activeLinkClasses = 'text-brand-primary font-semibold';
    const canAccessPortal = Boolean(currentUser?.isAdmin || currentUser?.artisanChefId);

    const handleMobileNavigate = (page: Page) => {
        setIsMobileMenuOpen(false);
        onNavigate(page);
    };

    return (
        <header className="bg-white/90 backdrop-blur-md sticky top-0 z-40 shadow-sm">
            <div className="container mx-auto px-4 py-3.5 flex justify-between items-center gap-4">
                <button
                    onClick={() => handleMobileNavigate('home')}
                    className="text-2xl font-bold text-brand-dark whitespace-nowrap shrink-0"
                    style={{ fontFamily: "'Playfair Display', serif" }}
                >
                    Go Kitchen
                </button>

                <nav className="hidden lg:flex gap-6 items-center text-sm font-medium">
                    <button onClick={() => onNavigate('home')} className={`${navLinkClasses} ${currentPage === 'home' ? activeLinkClasses : ''}`}>
                        Home
                    </button>
                    <button onClick={() => onNavigate('menu')} className={`${navLinkClasses} ${currentPage === 'menu' ? activeLinkClasses : ''}`}>
                        Menu
                    </button>
                    <button onClick={() => onNavigate('artisans')} className={`${navLinkClasses} ${currentPage === 'artisans' ? activeLinkClasses : ''}`}>
                        Artisans
                    </button>
                    <button onClick={() => onNavigate('subscription')} className={`${navLinkClasses} ${currentPage === 'subscription' ? activeLinkClasses : ''}`}>
                        Subscriptions
                    </button>
                    <button onClick={() => onNavigate('blog')} className={`${navLinkClasses} ${currentPage === 'blog' ? activeLinkClasses : ''}`}>
                        Blog
                    </button>
                    <button onClick={() => onNavigate('about')} className={`${navLinkClasses} ${currentPage === 'about' ? activeLinkClasses : ''}`}>
                        About
                    </button>
                    {canAccessPortal ? (
                        <button onClick={() => onNavigate('admin')} className={`${navLinkClasses} ${currentPage === 'admin' ? activeLinkClasses : ''}`}>
                            {currentUser?.artisanChefId ? 'Chef Portal' : 'Admin'}
                        </button>
                    ) : (
                        <button onClick={() => onNavigate('artisanLogin')} className={`${navLinkClasses} ${currentPage === 'artisanLogin' ? activeLinkClasses : ''}`}>
                            Chef Login
                        </button>
                    )}
                </nav>

                <div className="flex items-center gap-3 shrink-0">
                    <PWAInstallButton showFallback={true} />

                    <button
                        onClick={onCartClick}
                        className="relative text-gray-600 hover:text-brand-primary transition-colors p-1.5"
                        aria-label="Shopping cart"
                    >
                        <ShoppingCartIcon className="h-6 w-6" />
                        {cartItemCount > 0 && (
                            <span
                                key={cartItemCount}
                                className="absolute -top-1 -right-1 bg-brand-secondary text-white text-xs rounded-full h-5 w-5 flex items-center justify-center animate-pop tabular-nums"
                            >
                                {cartItemCount}
                            </span>
                        )}
                    </button>

                    {currentUser ? (
                        <div className="hidden sm:flex items-center gap-3">
                            <span className="font-semibold text-sm whitespace-nowrap">Welcome, {currentUser.name}!</span>
                            <button
                                onClick={onSignOut}
                                className="bg-gray-200 text-gray-700 font-semibold py-2 px-4 rounded-full hover:bg-gray-300 transition-colors duration-300 whitespace-nowrap text-sm"
                            >
                                Sign Out
                            </button>
                        </div>
                    ) : (
                        <div className="hidden sm:flex items-center gap-2">
                            <button
                                onClick={onSignInClick}
                                className="font-semibold text-gray-600 py-2 px-3.5 rounded-full hover:bg-gray-100 transition-colors duration-300 whitespace-nowrap text-sm"
                            >
                                Sign In
                            </button>
                            <button
                                onClick={onSignUpClick}
                                className="bg-brand-primary text-white font-semibold py-2 px-4 rounded-full hover:bg-amber-600 transition-colors duration-300 whitespace-nowrap text-sm"
                            >
                                Sign Up
                            </button>
                        </div>
                    )}

                    <button
                        type="button"
                        onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                        className="lg:hidden p-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
                        aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                        aria-expanded={isMobileMenuOpen}
                    >
                        {isMobileMenuOpen ? (
                            <CloseIcon className="h-6 w-6" />
                        ) : (
                            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        )}
                    </button>
                </div>
            </div>

            {/* Mobile & Installed App Navigation Drawer */}
            {isMobileMenuOpen && (
                <div className="lg:hidden border-t border-gray-200 bg-white px-4 py-4 space-y-2 shadow-md">
                    <div className="grid grid-cols-2 gap-2 text-sm font-medium">
                        <button onClick={() => handleMobileNavigate('home')} className={`text-left px-3 py-2.5 rounded-lg ${currentPage === 'home' ? 'bg-amber-50 text-brand-primary font-semibold' : 'text-gray-700 hover:bg-gray-50'}`}>
                            Home
                        </button>
                        <button onClick={() => handleMobileNavigate('menu')} className={`text-left px-3 py-2.5 rounded-lg ${currentPage === 'menu' ? 'bg-amber-50 text-brand-primary font-semibold' : 'text-gray-700 hover:bg-gray-50'}`}>
                            Menu
                        </button>
                        <button onClick={() => handleMobileNavigate('artisans')} className={`text-left px-3 py-2.5 rounded-lg ${currentPage === 'artisans' ? 'bg-amber-50 text-brand-primary font-semibold' : 'text-gray-700 hover:bg-gray-50'}`}>
                            Artisans
                        </button>
                        <button onClick={() => handleMobileNavigate('subscription')} className={`text-left px-3 py-2.5 rounded-lg ${currentPage === 'subscription' ? 'bg-amber-50 text-brand-primary font-semibold' : 'text-gray-700 hover:bg-gray-50'}`}>
                            Subscriptions
                        </button>
                        <button onClick={() => handleMobileNavigate('blog')} className={`text-left px-3 py-2.5 rounded-lg ${currentPage === 'blog' ? 'bg-amber-50 text-brand-primary font-semibold' : 'text-gray-700 hover:bg-gray-50'}`}>
                            Blog
                        </button>
                        <button onClick={() => handleMobileNavigate('about')} className={`text-left px-3 py-2.5 rounded-lg ${currentPage === 'about' ? 'bg-amber-50 text-brand-primary font-semibold' : 'text-gray-700 hover:bg-gray-50'}`}>
                            About
                        </button>
                        {canAccessPortal ? (
                            <button onClick={() => handleMobileNavigate('admin')} className={`text-left px-3 py-2.5 rounded-lg col-span-2 ${currentPage === 'admin' ? 'bg-amber-50 text-brand-primary font-semibold' : 'text-gray-700 hover:bg-gray-50'}`}>
                                {currentUser?.artisanChefId ? 'Chef Portal' : 'Admin Dashboard'}
                            </button>
                        ) : (
                            <button onClick={() => handleMobileNavigate('artisanLogin')} className={`text-left px-3 py-2.5 rounded-lg col-span-2 ${currentPage === 'artisanLogin' ? 'bg-amber-50 text-brand-primary font-semibold' : 'text-gray-700 hover:bg-gray-50'}`}>
                                Artisan Chef Login
                            </button>
                        )}
                    </div>

                    <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2 sm:hidden">
                        {currentUser ? (
                            <>
                                <span className="text-sm font-semibold text-brand-dark truncate">
                                    {currentUser.name}
                                </span>
                                <button
                                    onClick={() => {
                                        setIsMobileMenuOpen(false);
                                        onSignOut();
                                    }}
                                    className="bg-gray-200 text-gray-700 font-semibold py-2 px-4 rounded-lg text-sm"
                                >
                                    Sign Out
                                </button>
                            </>
                        ) : (
                            <>
                                <button
                                    onClick={() => {
                                        setIsMobileMenuOpen(false);
                                        onSignInClick();
                                    }}
                                    className="flex-1 py-2.5 text-sm font-semibold text-gray-700 border border-gray-300 rounded-lg"
                                >
                                    Sign In
                                </button>
                                <button
                                    onClick={() => {
                                        setIsMobileMenuOpen(false);
                                        onSignUpClick();
                                    }}
                                    className="flex-1 py-2.5 text-sm font-semibold bg-brand-primary text-white rounded-lg"
                                >
                                    Sign Up
                                </button>
                            </>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
};

export default Header;