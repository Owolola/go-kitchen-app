import React, { useState } from 'react';
import { ArtisanBooking, ArtisanChef, Page, User } from '../types';

interface ArtisanLoginPageProps {
    chefs: ArtisanChef[];
    artisanBookings: ArtisanBooking[];
    currentUser: User | null;
    onChefSignIn: (email: string) => void;
    onNavigate: (page: Page) => void;
    onSignOut: () => void;
}

const ArtisanLoginPage: React.FC<ArtisanLoginPageProps> = ({
    chefs,
    artisanBookings,
    currentUser,
    onChefSignIn,
    onNavigate,
    onSignOut,
}) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [selectedChefId, setSelectedChefId] = useState<string | null>(null);
    const [errorMessage, setErrorMessage] = useState('');

    const handleSelectChef = (chef: ArtisanChef) => {
        setSelectedChefId(chef.id);
        setEmail(chef.email);
        setPassword('chef1234');
        setErrorMessage('');
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmedEmail = email.trim().toLowerCase();
        if (!trimmedEmail || !password.trim()) {
            setErrorMessage('Please enter both your chef email and password.');
            return;
        }

        const matchedChef = chefs.find((c) => c.email.toLowerCase() === trimmedEmail);
        if (!matchedChef) {
            setErrorMessage(
                'No Artisan Chef profile matches that email. Select a chef profile on the left or enter a registered @gokitchen.com chef email.'
            );
            return;
        }

        setErrorMessage('');
        onChefSignIn(matchedChef.email);
    };

    if (currentUser?.artisanChefId) {
        const activeChef = chefs.find((c) => c.id === currentUser.artisanChefId);
        const myBookings = artisanBookings.filter((b) => b.chefId === currentUser.artisanChefId);
        const pendingCount = myBookings.filter((b) => b.status === 'Pending').length;

        return (
            <div className="container mx-auto px-4 py-16">
                <div className="max-w-lg mx-auto bg-white border border-gray-200 rounded-xl p-8 text-center shadow-sm">
                    <p className="text-xs font-semibold uppercase tracking-wider text-brand-secondary mb-2">
                        Artisan Chef Session Active
                    </p>
                    <h1
                        className="text-3xl font-bold text-brand-dark mb-2"
                        style={{ fontFamily: "'Playfair Display', serif" }}
                    >
                        Welcome back, {activeChef ? activeChef.name : currentUser.name}
                    </h1>
                    <p className="text-sm text-gray-600 mb-6 tabular-nums">
                        You currently have {myBookings.length} total booking{myBookings.length === 1 ? '' : 's'} ({pendingCount} pending review).
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3 justify-center">
                        <button
                            type="button"
                            onClick={() => onNavigate('admin')}
                            className="bg-brand-primary text-white font-semibold py-2.5 px-6 rounded-lg hover:bg-amber-600 transition-colors"
                        >
                            Open Chef Portal
                        </button>
                        <button
                            type="button"
                            onClick={onSignOut}
                            className="bg-gray-100 text-gray-700 font-semibold py-2.5 px-6 rounded-lg hover:bg-gray-200 transition-colors"
                        >
                            Sign Out
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-brand-light py-12 md:py-16">
            <div className="container mx-auto px-4">
                <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* Left Column: Artisan Roster Quick Selection */}
                    <div className="lg:col-span-7 space-y-6">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-brand-primary mb-2">
                                Go Kitchen Artisans · Chef Access
                            </p>
                            <h1
                                className="text-4xl md:text-5xl font-bold text-brand-dark mb-3 text-balance"
                                style={{ fontFamily: "'Playfair Display', serif" }}
                            >
                                Artisan Chef Login
                            </h1>
                            <p className="text-gray-600 text-base leading-relaxed max-w-xl">
                                Sign in to view upcoming in-home cooking reservations, review guest dietary notes, and confirm or complete client bookings.
                            </p>
                        </div>

                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3">
                                Registered Artisan Profiles (Click to Select)
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {chefs.map((chef) => {
                                    const chefBookings = artisanBookings.filter((b) => b.chefId === chef.id);
                                    const pending = chefBookings.filter((b) => b.status === 'Pending').length;
                                    const isSelected = selectedChefId === chef.id;

                                    return (
                                        <button
                                            key={chef.id}
                                            type="button"
                                            onClick={() => handleSelectChef(chef)}
                                            className={`text-left bg-white rounded-xl p-4 border transition-all flex items-center gap-3.5 ${
                                                isSelected
                                                    ? 'border-brand-primary ring-2 ring-brand-primary/30 shadow-sm'
                                                    : 'border-gray-200 hover:border-gray-300'
                                            }`}
                                        >
                                            <img
                                                src={chef.imageUrl}
                                                alt={chef.name}
                                                referrerPolicy="no-referrer"
                                                className="w-14 h-14 rounded-lg object-cover object-top shrink-0"
                                            />
                                            <div className="min-w-0">
                                                <p className="font-bold text-sm text-brand-dark truncate">
                                                    {chef.name}
                                                </p>
                                                <p className="text-xs text-gray-500 truncate">{chef.specialty}</p>
                                                <p className="text-xs text-brand-secondary font-medium mt-1 tabular-nums">
                                                    {chefBookings.length} booking{chefBookings.length === 1 ? '' : 's'} · {pending} pending
                                                </p>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Login Card */}
                    <div className="lg:col-span-5 bg-white border border-gray-200 rounded-xl p-6 md:p-8 shadow-sm">
                        <h2
                            className="text-2xl font-bold text-brand-dark mb-1"
                            style={{ fontFamily: "'Playfair Display', serif" }}
                        >
                            Sign In to Chef Portal
                        </h2>
                        <p className="text-sm text-gray-500 mb-6">
                            Enter your Go Kitchen Artisan credentials below.
                        </p>

                        {errorMessage && (
                            <div
                                role="alert"
                                className="mb-4 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg"
                            >
                                {errorMessage}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label htmlFor="artisan-email" className="block text-sm font-medium text-gray-700 mb-1">
                                    Chef Email Address
                                </label>
                                <input
                                    id="artisan-email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="e.g., kemi@gokitchen.com"
                                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary"
                                    required
                                />
                            </div>

                            <div>
                                <label htmlFor="artisan-password" className="block text-sm font-medium text-gray-700 mb-1">
                                    Password
                                </label>
                                <input
                                    id="artisan-password"
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter password"
                                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary"
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                className="w-full bg-brand-dark text-white font-semibold py-3 rounded-lg hover:bg-gray-800 transition-colors"
                            >
                                Sign In to Chef Portal
                            </button>
                        </form>

                        <div className="mt-6 pt-5 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                            <span>Looking to book a private chef?</span>
                            <button
                                type="button"
                                onClick={() => onNavigate('artisans')}
                                className="font-semibold text-brand-primary hover:underline"
                            >
                                Browse Artisans
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ArtisanLoginPage;
