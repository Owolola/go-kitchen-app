import React, { useState } from 'react';
import { MenuItemData } from '../types';
import { ARTISAN_HERO_IMAGE, INITIAL_ARTISAN_CHEFS } from '../constants';
import MenuItem from './MenuItem';
import MenuItemDetailModal from './MenuItemDetailModal';

interface HomePageProps {
    menuItems: MenuItemData[];
    onAddToCart: (item: MenuItemData) => void;
    onNavigateToMenu: () => void;
    onNavigateToArtisans: () => void;
    favoriteItems: string[];
    onToggleFavorite: (item: MenuItemData) => void;
}

const HomePage: React.FC<HomePageProps> = ({
    menuItems,
    onAddToCart,
    onNavigateToMenu,
    onNavigateToArtisans,
    favoriteItems,
    onToggleFavorite,
}) => {
    const [detailItem, setDetailItem] = useState<MenuItemData | null>(null);
    const featuredItems = menuItems.filter((item) => item.category === 'Nigerian Cuisine').slice(0, 3);
    const previewChefs = INITIAL_ARTISAN_CHEFS.slice(0, 3);

    return (
        <div>
            {/* Hero Section */}
            <section
                className="relative text-center py-20 md:py-32 px-4 bg-gray-800 text-white"
                style={{
                    backgroundImage: 'url(https://picsum.photos/seed/restaurant/1600/800)',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                }}
            >
                <div className="absolute inset-0 bg-black opacity-50"></div>
                <div className="relative z-10">
                    <h1
                        className="text-5xl md:text-7xl font-bold mb-4"
                        style={{ fontFamily: "'Playfair Display', serif" }}
                    >
                        Taste the Extraordinary
                    </h1>
                    <p className="text-lg md:text-xl text-gray-300 max-w-2xl mx-auto mb-8">
                        Discover a world of culinary excellence, where every dish tells a story.
                    </p>
                    <button
                        onClick={onNavigateToMenu}
                        className="bg-brand-primary text-white font-bold py-3 px-8 rounded-full text-lg hover:bg-amber-600 transition-all duration-300 transform hover:scale-105"
                    >
                        Explore Our Menu
                    </button>
                </div>
            </section>

            {/* Featured Dishes Section */}
            <section className="container mx-auto px-4 py-16">
                <div className="text-center mb-12">
                    <h2
                        className="text-4xl md:text-5xl font-bold text-brand-dark mb-4"
                        style={{ fontFamily: "'Playfair Display', serif" }}
                    >
                        Featured Dishes
                    </h2>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        Handpicked by our chefs, these are the flavors you don't want to miss.
                    </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {featuredItems.map((item) => (
                        <MenuItem
                            key={item.id}
                            item={item}
                            onAddToCart={onAddToCart}
                            isFavorited={favoriteItems.includes(item.id)}
                            onToggleFavorite={onToggleFavorite}
                            onViewDetails={setDetailItem}
                        />
                    ))}
                </div>
            </section>

            {/* Artisans In-Home Chef Showcase */}
            <section className="bg-white border-t border-gray-200">
                <div className="container mx-auto px-4 py-16">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
                        <div className="lg:col-span-6 flex flex-col justify-center">
                            <p className="text-sm font-semibold text-brand-primary mb-2">
                                Go Kitchen Artisans · Private Chefs at Home
                            </p>
                            <h2
                                className="text-4xl md:text-5xl font-bold text-brand-dark mb-4 text-balance"
                                style={{ fontFamily: "'Playfair Display', serif" }}
                            >
                                Bring Our Chefs Into Your Own Kitchen
                            </h2>
                            <p className="text-base md:text-lg text-gray-600 leading-relaxed mb-6">
                                Hosting an intimate dinner party, weekend terrace grill, or weekly wellness meal prep? Book a vetted Go Kitchen Artisan chef to shop, cook, plate, and clean up right in your home.
                            </p>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8 pt-4 border-t border-gray-100">
                                {previewChefs.map((chef) => (
                                    <div key={chef.id} className="text-left">
                                        <p className="font-semibold text-sm text-brand-dark">{chef.name}</p>
                                        <p className="text-xs text-gray-500">{chef.specialty}</p>
                                        <p className="text-xs font-semibold text-brand-secondary mt-0.5 tabular-nums">
                                            From ₦{chef.baseRate.toLocaleString()}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <div>
                                <button
                                    type="button"
                                    onClick={onNavigateToArtisans}
                                    className="bg-brand-dark text-white font-semibold py-3 px-7 rounded-full hover:bg-gray-800 transition-colors"
                                >
                                    Book an Artisan Chef
                                </button>
                            </div>
                        </div>

                        <div className="lg:col-span-6">
                            <div className="h-72 lg:h-full min-h-[320px] rounded-xl overflow-hidden border border-gray-200 bg-gray-100">
                                <img
                                    src={ARTISAN_HERO_IMAGE}
                                    alt="Go Kitchen Artisan private chef cooking in a home kitchen"
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <MenuItemDetailModal
                item={detailItem}
                isOpen={!!detailItem}
                onClose={() => setDetailItem(null)}
                onAddToCart={onAddToCart}
                isFavorited={detailItem ? favoriteItems.includes(detailItem.id) : false}
                onToggleFavorite={onToggleFavorite}
            />
        </div>
    );
};

export default HomePage;
