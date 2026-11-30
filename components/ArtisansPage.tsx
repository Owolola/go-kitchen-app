import React, { useState, useMemo } from 'react';
import { ArtisanBooking, ArtisanChef, ArtisanSpecialty, User } from '../types';
import { ARTISAN_HERO_IMAGE } from '../constants';
import ArtisanBookingModal from './ArtisanBookingModal';

interface ArtisansPageProps {
    chefs: ArtisanChef[];
    currentUser: User | null;
    onCreateBooking: (booking: Omit<ArtisanBooking, 'id' | 'status' | 'createdAt'>) => ArtisanBooking;
    onNavigateToArtisanLogin: () => void;
}

const SPECIALTY_FILTERS: ('All' | ArtisanSpecialty)[] = [
    'All',
    'Nigerian Fine Dining',
    'Grill & Open-Flame',
    'Healthy & Plant-Forward',
    'Continental & Pastry',
];

const ArtisansPage: React.FC<ArtisansPageProps> = ({
    chefs,
    currentUser,
    onCreateBooking,
    onNavigateToArtisanLogin,
}) => {
    const [selectedSpecialty, setSelectedSpecialty] = useState<'All' | ArtisanSpecialty>('All');
    const [selectedChef, setSelectedChef] = useState<ArtisanChef | null>(null);
    const [heroImgFailed, setHeroImgFailed] = useState(false);

    const filteredChefs = useMemo(() => {
        if (selectedSpecialty === 'All') return chefs;
        return chefs.filter((chef) => chef.specialty === selectedSpecialty);
    }, [chefs, selectedSpecialty]);

    return (
        <div className="bg-brand-light">
            {/* Hero Section */}
            <section className="relative bg-brand-dark text-white overflow-hidden">
                <div className="container mx-auto px-4 py-14 md:py-20">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
                        <div className="lg:col-span-6 flex flex-col justify-center">
                            <p className="text-sm font-medium text-amber-400 mb-3">
                                Go Kitchen Artisans · Private In-Home Dining
                            </p>
                            <h1
                                className="text-4xl md:text-5xl font-bold leading-tight mb-5 text-balance"
                                style={{ fontFamily: "'Playfair Display', serif" }}
                            >
                                Hire a Vetted Chef to Cook in Your Home
                            </h1>
                            <p className="text-gray-300 text-base md:text-lg leading-relaxed mb-8 max-w-xl">
                                From intimate multi-course Nigerian fine dining to weekend terrace grills and weekly nutrition meal prep, our private chefs handle ingredient sourcing, cooking, plating, and full kitchen cleanup.
                            </p>
                            <div className="flex flex-wrap items-center gap-4">
                                <a
                                    href="#artisan-roster"
                                    className="inline-block bg-brand-primary text-white font-semibold py-3 px-7 rounded-lg hover:bg-amber-600 transition-colors whitespace-nowrap"
                                >
                                    Browse Private Chefs
                                </a>
                                <button
                                    type="button"
                                    onClick={onNavigateToArtisanLogin}
                                    className="inline-block border border-white/30 text-white font-semibold py-3 px-6 rounded-lg hover:bg-white/10 transition-colors whitespace-nowrap"
                                >
                                    Artisan Chef Login
                                </button>
                            </div>
                        </div>

                        <div className="lg:col-span-6">
                            <div className="relative h-72 lg:h-full min-h-[320px] rounded-xl overflow-hidden border border-white/10 bg-gray-800">
                                {!heroImgFailed ? (
                                    <img
                                        src={ARTISAN_HERO_IMAGE}
                                        alt="Go Kitchen Artisan chef plating a private home dinner"
                                        referrerPolicy="no-referrer"
                                        onError={() => setHeroImgFailed(true)}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-amber-900/40 to-gray-900 p-8 text-center">
                                        <span className="text-lg font-semibold text-amber-200">
                                            Go Kitchen Artisans · In-Home Culinary Craft
                                        </span>
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
                            </div>
                        </div>
                    </div>

                    {/* How It Works Strip */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 pt-8 border-t border-white/15">
                        <div>
                            <p className="text-sm font-semibold text-amber-400">01. Select Your Artisan</p>
                            <p className="text-sm text-gray-300 mt-1">
                                Filter by culinary specialty, review sample tasting menus, and choose an available date.
                            </p>
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-amber-400">02. Fresh Market Sourcing</p>
                            <p className="text-sm text-gray-300 mt-1">
                                Your chef shops for fresh local produce and proteins tailored to your guest dietary notes.
                            </p>
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-amber-400">03. Cooked & Served at Home</p>
                            <p className="text-sm text-gray-300 mt-1">
                                Relax with your guests while we cook, plate, serve, and leave your kitchen spotless.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Chef Roster Section */}
            <section id="artisan-roster" className="container mx-auto px-4 py-14">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
                    <div>
                        <h2
                            className="text-3xl md:text-4xl font-bold text-brand-dark"
                            style={{ fontFamily: "'Playfair Display', serif" }}
                        >
                            Meet Our Home Chefs
                        </h2>
                        <p className="text-gray-600 mt-2">
                            Sessions include up to 4 guests; additional guests are ₦12,000 each (up to 16 guests).
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {SPECIALTY_FILTERS.map((specialty) => {
                            const isActive = selectedSpecialty === specialty;
                            return (
                                <button
                                    key={specialty}
                                    type="button"
                                    onClick={() => setSelectedSpecialty(specialty)}
                                    className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap ${
                                        isActive
                                            ? 'bg-brand-dark text-white border-brand-dark'
                                            : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                                    }`}
                                >
                                    {specialty}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {filteredChefs.map((chef) => (
                        <article
                            key={chef.id}
                            className="bg-white rounded-xl border border-gray-200 overflow-hidden flex flex-col shadow-sm hover:shadow-md transition-shadow"
                        >
                            <div className="aspect-[4/3] w-full bg-gray-100 overflow-hidden">
                                <img
                                    src={chef.imageUrl}
                                    alt={`${chef.name} — ${chef.specialty}`}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover object-top"
                                />
                            </div>

                            <div className="p-6 flex flex-col flex-grow">
                                <p className="text-xs font-medium text-gray-500">
                                    {chef.specialty} · {chef.experienceYears} yrs exp · {chef.rating.toFixed(1)} ({chef.reviewCount} reviews)
                                </p>

                                <div className="flex items-baseline justify-between gap-4 mt-2">
                                    <h3
                                        className="text-2xl font-bold text-brand-dark"
                                        style={{ fontFamily: "'Playfair Display', serif" }}
                                    >
                                        {chef.name}
                                    </h3>
                                    <span className="text-lg font-bold text-brand-dark tabular-nums whitespace-nowrap">
                                        ₦{chef.baseRate.toLocaleString()}
                                    </span>
                                </div>
                                <p className="text-sm text-gray-500 mb-3">
                                    {chef.title} · {chef.location}
                                </p>

                                <p className="text-sm text-gray-600 leading-relaxed mb-4">{chef.bio}</p>

                                <div className="border-t border-gray-100 pt-4 mb-5">
                                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">
                                        Signature Dishes
                                    </p>
                                    <ul className="space-y-1 text-sm text-gray-700">
                                        {chef.sampleMenus.map((dish) => (
                                            <li key={dish}>• {dish}</li>
                                        ))}
                                    </ul>
                                </div>

                                <div className="mt-auto pt-4 border-t border-gray-100 flex items-center justify-between gap-4">
                                    <span className="text-xs text-gray-500">
                                        Available: {chef.availableDays.join(', ')}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setSelectedChef(chef)}
                                        className="bg-brand-secondary text-white font-semibold py-2.5 px-5 rounded-lg hover:bg-emerald-600 transition-colors whitespace-nowrap"
                                    >
                                        Book {chef.name.split(' ')[1]}
                                    </button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            </section>

            <ArtisanBookingModal
                chef={selectedChef}
                isOpen={!!selectedChef}
                onClose={() => setSelectedChef(null)}
                currentUser={currentUser}
                onCreateBooking={onCreateBooking}
            />
        </div>
    );
};

export default ArtisansPage;
