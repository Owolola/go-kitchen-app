import React, { useState, useMemo } from 'react';
import { DietaryTag, MenuItemData } from '../types';
import MenuItem from './MenuItem';
import MenuItemDetailModal from './MenuItemDetailModal';
import DietaryTagIcon from './icons/DietaryTagIcon';

interface MenuPageProps {
    menuItems: MenuItemData[];
    onAddToCart: (item: MenuItemData) => void;
    favoriteItems: string[];
    onToggleFavorite: (item: MenuItemData) => void;
}

const DIETARY_FILTERS: DietaryTag[] = ['Vegetarian', 'Gluten-Free', 'Spicy'];

const MenuPage: React.FC<MenuPageProps> = ({
    menuItems,
    onAddToCart,
    favoriteItems,
    onToggleFavorite,
}) => {
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [selectedDietaryTags, setSelectedDietaryTags] = useState<DietaryTag[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [detailItem, setDetailItem] = useState<MenuItemData | null>(null);

    const categories = useMemo(
        () => ['All', ...Array.from(new Set(menuItems.map((item) => item.category)))],
        [menuItems]
    );

    const toggleDietaryTag = (tag: DietaryTag) => {
        setSelectedDietaryTags((prev) =>
            prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
        );
    };

    const filteredItems = useMemo(() => {
        const lowercasedQuery = searchQuery.toLowerCase().trim();

        return menuItems.filter((item) => {
            const categoryMatch = selectedCategory === 'All' || item.category === selectedCategory;
            if (!categoryMatch) {
                return false;
            }

            const dietaryMatch =
                selectedDietaryTags.length === 0 ||
                selectedDietaryTags.every((tag) => item.dietaryTags.includes(tag));
            if (!dietaryMatch) {
                return false;
            }

            if (lowercasedQuery === '') {
                return true;
            }

            const searchMatch =
                item.name.toLowerCase().includes(lowercasedQuery) ||
                item.description.toLowerCase().includes(lowercasedQuery);
            return searchMatch;
        });
    }, [selectedCategory, selectedDietaryTags, searchQuery, menuItems]);

    const activeFilterClasses = 'bg-brand-dark text-white';
    const inactiveFilterClasses = 'bg-white text-gray-700 hover:bg-gray-100';

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="text-center mb-12">
                <h1
                    className="text-5xl md:text-6xl font-bold text-brand-dark mb-4"
                    style={{ fontFamily: "'Playfair Display', serif" }}
                >
                    Our Culinary Delights
                </h1>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                    Experience flavors from around the world, crafted with passion and the freshest ingredients. Click any dish to inspect its full nutritional profile.
                </p>
            </div>

            <div className="mb-6 w-full max-w-lg mx-auto">
                <input
                    type="search"
                    placeholder="Search for your favorite dish..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-5 py-3 border border-gray-300 rounded-full shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
                />
            </div>

            {/* Category Filter Buttons */}
            <div className="flex justify-center flex-wrap gap-3 mb-5">
                {categories.map((category) => (
                    <button
                        key={category}
                        onClick={() => setSelectedCategory(category)}
                        className={`px-5 py-2 rounded-full font-semibold transition-colors duration-300 shadow-sm whitespace-nowrap ${
                            selectedCategory === category ? activeFilterClasses : inactiveFilterClasses
                        }`}
                    >
                        {category}
                    </button>
                ))}
            </div>

            {/* Dietary Preference Toggles */}
            <div className="flex justify-center flex-wrap items-center gap-2.5 mb-12">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 mr-1">
                    Dietary:
                </span>
                {DIETARY_FILTERS.map((tag) => {
                    const isActive = selectedDietaryTags.includes(tag);
                    return (
                        <button
                            key={tag}
                            type="button"
                            onClick={() => toggleDietaryTag(tag)}
                            aria-pressed={isActive}
                            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium border transition-colors whitespace-nowrap ${
                                isActive
                                    ? 'bg-brand-secondary text-white border-brand-secondary shadow-sm'
                                    : 'bg-white text-gray-700 border-gray-300 hover:border-brand-secondary hover:text-brand-secondary'
                            }`}
                        >
                            <DietaryTagIcon tag={tag} className="w-4 h-4" />
                            <span>{tag}</span>
                        </button>
                    );
                })}
                {selectedDietaryTags.length > 0 && (
                    <button
                        type="button"
                        onClick={() => setSelectedDietaryTags([])}
                        className="text-xs font-medium text-gray-500 hover:text-brand-dark underline ml-2"
                    >
                        Clear dietary filters
                    </button>
                )}
            </div>

            {filteredItems.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {filteredItems.map((item) => (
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
            ) : (
                <div className="text-center py-16">
                    <h3 className="text-2xl font-semibold text-brand-dark mb-2">No Dishes Found</h3>
                    <p className="text-gray-500 mb-4">
                        Try adjusting your search, category, or dietary filters.
                    </p>
                    {(selectedDietaryTags.length > 0 || selectedCategory !== 'All' || searchQuery) && (
                        <button
                            type="button"
                            onClick={() => {
                                setSelectedCategory('All');
                                setSelectedDietaryTags([]);
                                setSearchQuery('');
                            }}
                            className="px-5 py-2 bg-brand-primary text-white font-semibold rounded-full hover:bg-amber-600 transition-colors"
                        >
                            Reset All Filters
                        </button>
                    )}
                </div>
            )}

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

export default MenuPage;
