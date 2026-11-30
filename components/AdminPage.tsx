import React, { useState, useEffect, useMemo } from 'react';
import {
    ArtisanBooking,
    ArtisanBookingStatus,
    DietaryTag,
    MenuItemData,
    User,
} from '../types';
import { INITIAL_ARTISAN_CHEFS } from '../constants';

interface AdminPageProps {
    currentUser: User;
    onAddItem: (item: Omit<MenuItemData, 'id' | 'reviews'>) => void;
    menuItems: MenuItemData[];
    onUpdateItems: (items: MenuItemData[]) => void;
    artisanBookings: ArtisanBooking[];
    onUpdateBookingStatus: (bookingId: string, status: ArtisanBookingStatus) => void;
}

const DIETARY_TAGS: DietaryTag[] = ['Vegetarian', 'Gluten-Free', 'Spicy'];
const BOOKING_STATUS_FILTER: ('All' | ArtisanBookingStatus)[] = [
    'All',
    'Pending',
    'Confirmed',
    'Completed',
    'Cancelled',
];

const AdminPage: React.FC<AdminPageProps> = ({
    currentUser,
    onAddItem,
    menuItems,
    onUpdateItems,
    artisanBookings,
    onUpdateBookingStatus,
}) => {
    const isChefOnly = Boolean(currentUser.artisanChefId && !currentUser.isAdmin);
    const activeChef = INITIAL_ARTISAN_CHEFS.find((c) => c.id === currentUser.artisanChefId);

    const [activeTab, setActiveTab] = useState<'bookings' | 'add' | 'stock'>(
        isChefOnly ? 'bookings' : 'bookings'
    );
    const [statusFilter, setStatusFilter] = useState<'All' | ArtisanBookingStatus>('All');
    const [chefFilter, setChefFilter] = useState<string>('All');

    // Add New Item form state
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [price, setPrice] = useState('');
    const [category, setCategory] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    const [isInStock, setIsInStock] = useState(true);
    const [dietaryTags, setDietaryTags] = useState<DietaryTag[]>([]);
    const [calories, setCalories] = useState('450');
    const [protein, setProtein] = useState('20');
    const [carbs, setCarbs] = useState('45');
    const [fat, setFat] = useState('18');
    const [servingSize, setServingSize] = useState('1 serving (350g)');

    // Manage stock state
    const [editableMenuItems, setEditableMenuItems] = useState<MenuItemData[]>(menuItems);

    useEffect(() => {
        setEditableMenuItems(menuItems);
    }, [menuItems]);

    const visibleBookings = useMemo(() => {
        return artisanBookings.filter((booking) => {
            if (isChefOnly && currentUser.artisanChefId && booking.chefId !== currentUser.artisanChefId) {
                return false;
            }
            if (!isChefOnly && chefFilter !== 'All' && booking.chefId !== chefFilter) {
                return false;
            }
            if (statusFilter !== 'All' && booking.status !== statusFilter) {
                return false;
            }
            return true;
        });
    }, [artisanBookings, isChefOnly, currentUser.artisanChefId, chefFilter, statusFilter]);

    const bookingCounts = useMemo(() => {
        const scoped = isChefOnly
            ? artisanBookings.filter((b) => b.chefId === currentUser.artisanChefId)
            : artisanBookings;
        return {
            total: scoped.length,
            pending: scoped.filter((b) => b.status === 'Pending').length,
            confirmed: scoped.filter((b) => b.status === 'Confirmed').length,
            completed: scoped.filter((b) => b.status === 'Completed').length,
        };
    }, [artisanBookings, isChefOnly, currentUser.artisanChefId]);

    const handleToggleDietaryTag = (tag: DietaryTag) => {
        setDietaryTags((prev) =>
            prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
        );
    };

    const handleAddNewItem = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !description || !price || !category || !imageUrl) {
            return;
        }

        onAddItem({
            name,
            description,
            price: Number(price),
            category,
            imageUrl,
            isInStock,
            dietaryTags,
            nutrition: {
                calories: Math.max(0, Number(calories) || 0),
                protein: Math.max(0, Number(protein) || 0),
                carbs: Math.max(0, Number(carbs) || 0),
                fat: Math.max(0, Number(fat) || 0),
                fiber: 4,
                sugar: 5,
                servingSize: servingSize.trim() || '1 serving',
            },
        });

        setName('');
        setDescription('');
        setPrice('');
        setCategory('');
        setImageUrl('');
        setIsInStock(true);
        setDietaryTags([]);
    };

    const handleStockToggle = (itemId: string) => {
        setEditableMenuItems((prevItems) =>
            prevItems.map((item) =>
                item.id === itemId ? { ...item, isInStock: !item.isInStock } : item
            )
        );
    };

    const handleSaveChanges = () => {
        onUpdateItems(editableMenuItems);
    };

    const getStatusBadgeClasses = (status: ArtisanBookingStatus) => {
        switch (status) {
            case 'Pending':
                return 'bg-amber-100 text-amber-800 border-amber-200';
            case 'Confirmed':
                return 'bg-emerald-100 text-emerald-800 border-emerald-200';
            case 'Completed':
                return 'bg-slate-100 text-slate-800 border-slate-200';
            case 'Cancelled':
                return 'bg-red-100 text-red-800 border-red-200';
        }
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="max-w-5xl mx-auto">
                <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                            {isChefOnly ? 'Artisan Chef Portal' : 'Operations & Menu Console'}
                        </p>
                        <h1
                            className="text-4xl font-bold text-brand-dark mt-1"
                            style={{ fontFamily: "'Playfair Display', serif" }}
                        >
                            {isChefOnly && activeChef
                                ? `${activeChef.name} — Schedule & Bookings`
                                : 'Admin Dashboard'}
                        </h1>
                    </div>

                    {!isChefOnly && (
                        <div className="flex items-center gap-1 p-1 bg-gray-200/80 rounded-lg self-start">
                            <button
                                type="button"
                                onClick={() => setActiveTab('bookings')}
                                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                                    activeTab === 'bookings'
                                        ? 'bg-white text-brand-dark shadow-sm'
                                        : 'text-gray-600 hover:text-brand-dark'
                                }`}
                            >
                                Chef Bookings ({bookingCounts.total})
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab('add')}
                                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                                    activeTab === 'add'
                                        ? 'bg-white text-brand-dark shadow-sm'
                                        : 'text-gray-600 hover:text-brand-dark'
                                }`}
                            >
                                Add Menu Item
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab('stock')}
                                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                                    activeTab === 'stock'
                                        ? 'bg-white text-brand-dark shadow-sm'
                                        : 'text-gray-600 hover:text-brand-dark'
                                }`}
                            >
                                Menu Stock
                            </button>
                        </div>
                    )}
                </div>

                {/* Chef Bookings View */}
                {(isChefOnly || activeTab === 'bookings') && (
                    <div className="space-y-6">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="bg-white border border-gray-200 rounded-lg p-4">
                                <p className="text-xs text-gray-500">Total Bookings</p>
                                <p className="text-2xl font-bold text-brand-dark mt-1 tabular-nums">
                                    {bookingCounts.total}
                                </p>
                            </div>
                            <div className="bg-white border border-gray-200 rounded-lg p-4">
                                <p className="text-xs text-gray-500">Pending Review</p>
                                <p className="text-2xl font-bold text-amber-600 mt-1 tabular-nums">
                                    {bookingCounts.pending}
                                </p>
                            </div>
                            <div className="bg-white border border-gray-200 rounded-lg p-4">
                                <p className="text-xs text-gray-500">Confirmed</p>
                                <p className="text-2xl font-bold text-emerald-600 mt-1 tabular-nums">
                                    {bookingCounts.confirmed}
                                </p>
                            </div>
                            <div className="bg-white border border-gray-200 rounded-lg p-4">
                                <p className="text-xs text-gray-500">Completed</p>
                                <p className="text-2xl font-bold text-slate-700 mt-1 tabular-nums">
                                    {bookingCounts.completed}
                                </p>
                            </div>
                        </div>

                        <div className="bg-white border border-gray-200 rounded-lg p-6">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                                <div className="flex flex-wrap gap-2">
                                    {BOOKING_STATUS_FILTER.map((status) => (
                                        <button
                                            key={status}
                                            type="button"
                                            onClick={() => setStatusFilter(status)}
                                            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md border transition-colors ${
                                                statusFilter === status
                                                    ? 'bg-brand-dark text-white border-brand-dark'
                                                    : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                                            }`}
                                        >
                                            {status}
                                        </button>
                                    ))}
                                </div>

                                {!isChefOnly && (
                                    <select
                                        value={chefFilter}
                                        onChange={(e) => setChefFilter(e.target.value)}
                                        className="px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-brand-primary"
                                        aria-label="Filter bookings by chef"
                                    >
                                        <option value="All">All Artisan Chefs</option>
                                        {INITIAL_ARTISAN_CHEFS.map((chef) => (
                                            <option key={chef.id} value={chef.id}>
                                                {chef.name}
                                            </option>
                                        ))}
                                    </select>
                                )}
                            </div>

                            {visibleBookings.length === 0 ? (
                                <div className="text-center py-12 text-gray-500">
                                    <p className="font-medium text-brand-dark">No bookings match the current filter.</p>
                                    <p className="text-sm mt-1">
                                        New requests submitted on the Artisans page will appear here immediately.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {visibleBookings.map((booking) => (
                                        <div
                                            key={booking.id}
                                            className="border border-gray-200 rounded-lg p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-gray-50/50"
                                        >
                                            <div className="space-y-1.5">
                                                <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                                                    <span className="font-mono font-semibold text-brand-dark">
                                                        #{booking.id}
                                                    </span>
                                                    <span>·</span>
                                                    <span className="font-medium text-gray-700">
                                                        {booking.chefName}
                                                    </span>
                                                    <span>·</span>
                                                    <span
                                                        className={`px-2 py-0.5 rounded border text-xs font-semibold ${getStatusBadgeClasses(
                                                            booking.status
                                                        )}`}
                                                    >
                                                        {booking.status}
                                                    </span>
                                                </div>

                                                <h3 className="text-lg font-bold text-brand-dark">
                                                    {booking.occasion} — {booking.customerName}
                                                </h3>

                                                <p className="text-sm text-gray-600 tabular-nums">
                                                    {booking.eventDate} at {booking.eventTime} · {booking.guestCount} guests ·{' '}
                                                    {booking.address}
                                                </p>

                                                <p className="text-xs text-gray-500">
                                                    Contact: {booking.customerPhone} · {booking.customerEmail}
                                                    {booking.paymentStatus && (
                                                        <>
                                                            {' · '}
                                                            <span
                                                                className={`font-semibold ${
                                                                    booking.paymentStatus === 'Paid'
                                                                        ? 'text-emerald-700'
                                                                        : 'text-amber-700'
                                                                }`}
                                                            >
                                                                {booking.paymentStatus}
                                                                {booking.paymentMethod ? ` (${booking.paymentMethod.toUpperCase()})` : ''}
                                                            </span>
                                                        </>
                                                    )}
                                                </p>

                                                {booking.dietaryNotes && (
                                                    <p className="text-xs text-gray-700 pt-1">
                                                        <span className="font-semibold">Notes:</span> {booking.dietaryNotes}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-3 shrink-0">
                                                <span className="text-xl font-bold text-brand-dark tabular-nums">
                                                    ₦{booking.totalAmount.toLocaleString()}
                                                </span>
                                                <div className="flex flex-wrap gap-2">
                                                    {booking.status === 'Pending' && (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                onUpdateBookingStatus(booking.id, 'Confirmed')
                                                            }
                                                            className="px-3 py-1.5 text-xs font-semibold bg-brand-secondary text-white rounded-md hover:bg-emerald-600 transition-colors"
                                                        >
                                                            Confirm
                                                        </button>
                                                    )}
                                                    {booking.status === 'Confirmed' && (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                onUpdateBookingStatus(booking.id, 'Completed')
                                                            }
                                                            className="px-3 py-1.5 text-xs font-semibold bg-brand-dark text-white rounded-md hover:bg-gray-800 transition-colors"
                                                        >
                                                            Mark Completed
                                                        </button>
                                                    )}
                                                    {(booking.status === 'Pending' || booking.status === 'Confirmed') && (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                onUpdateBookingStatus(booking.id, 'Cancelled')
                                                            }
                                                            className="px-3 py-1.5 text-xs font-semibold border border-red-300 text-red-700 rounded-md hover:bg-red-50 transition-colors"
                                                        >
                                                            Cancel
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Add Menu Item Tab (Admin Only) */}
                {!isChefOnly && activeTab === 'add' && (
                    <div className="bg-white p-8 rounded-lg border border-gray-200 max-w-2xl mx-auto">
                        <h2
                            className="text-3xl font-bold text-brand-dark mb-6 text-center"
                            style={{ fontFamily: "'Playfair Display', serif" }}
                        >
                            Add New Menu Item
                        </h2>
                        <form onSubmit={handleAddNewItem} className="space-y-6">
                            <div>
                                <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-1">
                                    Dish Name
                                </label>
                                <input
                                    type="text"
                                    id="name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary"
                                    placeholder="e.g., Spicy Suya Skewers"
                                    required
                                />
                            </div>

                            <div>
                                <label htmlFor="description" className="block text-sm font-semibold text-gray-700 mb-1">
                                    Description
                                </label>
                                <textarea
                                    id="description"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    rows={3}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary"
                                    placeholder="A brief, enticing description of the dish."
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label htmlFor="price" className="block text-sm font-semibold text-gray-700 mb-1">
                                        Price (₦)
                                    </label>
                                    <input
                                        type="number"
                                        id="price"
                                        value={price}
                                        onChange={(e) => setPrice(e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary"
                                        placeholder="e.g., 15000"
                                        required
                                    />
                                </div>
                                <div>
                                    <label htmlFor="category" className="block text-sm font-semibold text-gray-700 mb-1">
                                        Category
                                    </label>
                                    <input
                                        type="text"
                                        id="category"
                                        value={category}
                                        onChange={(e) => setCategory(e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary"
                                        placeholder="e.g., Nigerian Cuisine"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="imageUrl" className="block text-sm font-semibold text-gray-700 mb-1">
                                    Image URL
                                </label>
                                <input
                                    type="text"
                                    id="imageUrl"
                                    value={imageUrl}
                                    onChange={(e) => setImageUrl(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary"
                                    placeholder="https://example.com/image.jpg"
                                    required
                                />
                            </div>

                            <div>
                                <p className="block text-sm font-semibold text-gray-700 mb-2">Dietary Tags</p>
                                <div className="flex flex-wrap gap-4">
                                    {DIETARY_TAGS.map((tag) => (
                                        <label key={tag} className="inline-flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={dietaryTags.includes(tag)}
                                                onChange={() => handleToggleDietaryTag(tag)}
                                                className="h-4 w-4 rounded border-gray-300 text-brand-secondary focus:ring-brand-secondary"
                                            />
                                            <span>{tag}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div className="border-t border-gray-200 pt-4">
                                <p className="text-sm font-semibold text-gray-700 mb-3">Nutritional Info</p>
                                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                                    <div>
                                        <label className="block text-xs text-gray-600 mb-1">Calories</label>
                                        <input
                                            type="number"
                                            value={calories}
                                            onChange={(e) => setCalories(e.target.value)}
                                            className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-600 mb-1">Protein (g)</label>
                                        <input
                                            type="number"
                                            value={protein}
                                            onChange={(e) => setProtein(e.target.value)}
                                            className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-600 mb-1">Carbs (g)</label>
                                        <input
                                            type="number"
                                            value={carbs}
                                            onChange={(e) => setCarbs(e.target.value)}
                                            className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-600 mb-1">Fat (g)</label>
                                        <input
                                            type="number"
                                            value={fat}
                                            onChange={(e) => setFat(e.target.value)}
                                            className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-600 mb-1">Serving</label>
                                        <input
                                            type="text"
                                            value={servingSize}
                                            onChange={(e) => setServingSize(e.target.value)}
                                            className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center">
                                <input
                                    id="isInStock"
                                    type="checkbox"
                                    checked={isInStock}
                                    onChange={(e) => setIsInStock(e.target.checked)}
                                    className="h-4 w-4 rounded border-gray-300 text-brand-secondary focus:ring-brand-secondary"
                                />
                                <label htmlFor="isInStock" className="ml-3 block text-sm font-medium text-gray-900">
                                    Item is in stock
                                </label>
                            </div>

                            <button
                                type="submit"
                                className="w-full bg-brand-secondary text-white font-bold py-3 px-6 rounded-lg hover:bg-emerald-600 transition-colors"
                            >
                                Add Menu Item
                            </button>
                        </form>
                    </div>
                )}

                {/* Manage Stock Tab (Admin Only) */}
                {!isChefOnly && activeTab === 'stock' && (
                    <div className="bg-white p-8 rounded-lg border border-gray-200 max-w-2xl mx-auto">
                        <h2
                            className="text-3xl font-bold text-brand-dark mb-6 text-center"
                            style={{ fontFamily: "'Playfair Display', serif" }}
                        >
                            Manage Menu Stock
                        </h2>
                        <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                            {[...editableMenuItems]
                                .sort((a, b) => a.name.localeCompare(b.name))
                                .map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex justify-between items-center p-4 border rounded-lg bg-gray-50"
                                    >
                                        <div>
                                            <p className="font-semibold text-brand-dark">{item.name}</p>
                                            <p
                                                className={`text-sm font-medium ${
                                                    item.isInStock ? 'text-green-600' : 'text-red-600'
                                                }`}
                                            >
                                                {item.isInStock ? 'In Stock' : 'Out of Stock'}
                                            </p>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={item.isInStock}
                                                onChange={() => handleStockToggle(item.id)}
                                                className="sr-only peer"
                                                aria-label={`Toggle stock status for ${item.name}`}
                                            />
                                            <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-focus:ring-2 peer-focus:ring-brand-primary/50 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-secondary"></div>
                                        </label>
                                    </div>
                                ))}
                        </div>
                        <div className="mt-8">
                            <button
                                onClick={handleSaveChanges}
                                className="w-full bg-brand-primary text-white font-bold py-3 px-6 rounded-lg hover:bg-amber-600 transition-colors"
                            >
                                Save Stock Changes
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminPage;