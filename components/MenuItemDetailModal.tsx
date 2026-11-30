import React from 'react';
import { MenuItemData } from '../types';
import CloseIcon from './icons/CloseIcon';
import StarRating from './StarRating';
import DietaryTagIcon from './icons/DietaryTagIcon';

interface MenuItemDetailModalProps {
    item: MenuItemData | null;
    isOpen: boolean;
    onClose: () => void;
    onAddToCart: (item: MenuItemData) => void;
    isFavorited: boolean;
    onToggleFavorite: (item: MenuItemData) => void;
}

const MenuItemDetailModal: React.FC<MenuItemDetailModalProps> = ({
    item,
    isOpen,
    onClose,
    onAddToCart,
    isFavorited,
    onToggleFavorite,
}) => {
    if (!isOpen || !item) return null;

    const { nutrition } = item;
    const proteinKcal = nutrition.protein * 4;
    const carbsKcal = nutrition.carbs * 4;
    const fatKcal = nutrition.fat * 9;
    const totalMacroKcal = Math.max(proteinKcal + carbsKcal + fatKcal, 1);

    const proteinPct = Math.round((proteinKcal / totalMacroKcal) * 100);
    const carbsPct = Math.round((carbsKcal / totalMacroKcal) * 100);
    const fatPct = Math.max(0, 100 - proteinPct - carbsPct);

    const averageRating =
        item.reviews.length > 0
            ? item.reviews.reduce((sum, r) => sum + r.rating, 0) / item.reviews.length
            : 0;

    return (
        <div
            className="fixed inset-0 bg-black/60 z-50 flex justify-center items-center p-4 overflow-y-auto"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby="dish-detail-title"
        >
            <div
                className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="grid grid-cols-1 md:grid-cols-2">
                    <div className="relative min-h-[260px] md:min-h-full bg-gray-100">
                        <img
                            src={item.imageUrl}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                        />
                        {!item.isInStock && (
                            <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                                <span className="text-white text-lg font-bold tracking-wider uppercase">
                                    Out of Stock
                                </span>
                            </div>
                        )}
                    </div>

                    <div className="p-6 md:p-8 flex flex-col">
                        <div className="flex items-start justify-between gap-4 mb-2">
                            <div>
                                <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                                    {item.category}
                                    {item.dietaryTags.length > 0 && ` · ${item.dietaryTags.join(' · ')}`}
                                </p>
                                <h2
                                    id="dish-detail-title"
                                    className="text-2xl font-bold text-brand-dark mt-1"
                                    style={{ fontFamily: "'Playfair Display', serif" }}
                                >
                                    {item.name}
                                </h2>
                            </div>
                            <button
                                onClick={onClose}
                                className="text-gray-400 hover:text-gray-700 p-1 rounded-lg transition-colors"
                                aria-label="Close dish details"
                            >
                                <CloseIcon className="h-6 w-6" />
                            </button>
                        </div>

                        {item.reviews.length > 0 && (
                            <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
                                <StarRating rating={averageRating} />
                                <span className="tabular-nums">
                                    ({item.reviews.length} review{item.reviews.length > 1 ? 's' : ''})
                                </span>
                            </div>
                        )}

                        {item.dietaryTags.length > 0 && (
                            <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-gray-700 mb-3">
                                {item.dietaryTags.map((tag) => (
                                    <span key={tag} className="inline-flex items-center gap-1.5">
                                        <DietaryTagIcon tag={tag} className="w-3.5 h-3.5 text-brand-secondary" />
                                        <span>{tag}</span>
                                    </span>
                                ))}
                            </div>
                        )}

                        <p className="text-sm text-gray-600 leading-relaxed mb-5">{item.description}</p>

                        {/* Nutritional Information Panel */}
                        <div className="border border-gray-200 rounded-lg p-4 bg-gray-50 mb-6">
                            <div className="flex items-baseline justify-between border-b border-gray-200 pb-2 mb-3">
                                <h3 className="text-sm font-bold text-brand-dark">Nutritional Information</h3>
                                <span className="text-xs text-gray-500">Serving: {nutrition.servingSize}</span>
                            </div>

                            <div className="flex items-baseline justify-between mb-3">
                                <span className="text-sm font-medium text-gray-700">Energy</span>
                                <span className="text-xl font-bold text-brand-dark tabular-nums">
                                    {nutrition.calories} kcal
                                </span>
                            </div>

                            {/* Macro Calorie Distribution Bar */}
                            <div className="mb-3">
                                <div className="h-2 w-full rounded-full overflow-hidden flex bg-gray-200">
                                    <div
                                        style={{ width: `${proteinPct}%` }}
                                        className="bg-emerald-500"
                                        title={`Protein ${proteinPct}%`}
                                    />
                                    <div
                                        style={{ width: `${carbsPct}%` }}
                                        className="bg-amber-500"
                                        title={`Carbs ${carbsPct}%`}
                                    />
                                    <div
                                        style={{ width: `${fatPct}%` }}
                                        className="bg-slate-600"
                                        title={`Fat ${fatPct}%`}
                                    />
                                </div>
                                <div className="flex justify-between text-[11px] text-gray-500 mt-1.5 tabular-nums">
                                    <span>Protein {proteinPct}%</span>
                                    <span>Carbs {carbsPct}%</span>
                                    <span>Fat {fatPct}%</span>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-200 text-center">
                                <div>
                                    <p className="text-xs text-gray-500">Protein</p>
                                    <p className="text-sm font-semibold text-brand-dark tabular-nums">{nutrition.protein}g</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Carbs</p>
                                    <p className="text-sm font-semibold text-brand-dark tabular-nums">{nutrition.carbs}g</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Fat</p>
                                    <p className="text-sm font-semibold text-brand-dark tabular-nums">{nutrition.fat}g</p>
                                </div>
                            </div>

                            <div className="flex justify-between text-xs text-gray-600 pt-2.5 mt-2.5 border-t border-gray-200 tabular-nums">
                                <span>Dietary Fiber: {nutrition.fiber}g</span>
                                <span>Sugars: {nutrition.sugar}g</span>
                            </div>
                        </div>

                        <div className="mt-auto flex items-center justify-between gap-3 pt-2 border-t border-gray-100">
                            <div>
                                <p className="text-xs text-gray-500">Price</p>
                                <p className="text-2xl font-bold text-brand-dark tabular-nums">
                                    ₦{item.price.toLocaleString()}
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => onToggleFavorite(item)}
                                    className="px-3 py-2 text-sm font-medium border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors whitespace-nowrap"
                                >
                                    {isFavorited ? 'Saved' : 'Save'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        onAddToCart(item);
                                        onClose();
                                    }}
                                    disabled={!item.isInStock}
                                    className="bg-brand-secondary text-white font-semibold py-2.5 px-5 rounded-lg hover:bg-emerald-600 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed whitespace-nowrap"
                                >
                                    {item.isInStock ? 'Add to Cart' : 'Out of Stock'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MenuItemDetailModal;
