import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import {
    ArtisanBooking,
    ArtisanBookingStatus,
    CartItem,
    MenuItemData,
    Page,
    User,
} from './types';
import {
    INITIAL_ARTISAN_BOOKINGS,
    INITIAL_ARTISAN_CHEFS,
    INITIAL_MENU_ITEMS,
} from './constants';
import Header from './components/Header';
import Footer from './components/Footer';
import Cart from './components/Cart';
import Chatbot from './components/Chatbot';
import Checkout, { OrderPaymentReceipt } from './components/icons/Checkout';
import OrderSuccess from './components/OrderSuccess';
import HomePage from './components/HomePage';
import MenuPage from './components/MenuPage';
import ArtisansPage from './components/ArtisansPage';
import ArtisanLoginPage from './components/ArtisanLoginPage';
import SubscriptionPage from './components/SubscriptionPage';
import BlogPage from './components/BlogPage';
import AboutPage from './components/AboutPage';
import AuthModal from './components/AuthModal';
import AdminPage from './components/AdminPage';
import { OfflineIndicator } from './components/OfflineIndicator';
import StarFilledIcon from './components/icons/StarFilledIcon';
import CloseIcon from './components/icons/CloseIcon';

type AuthModalState = 'signIn' | 'signUp' | null;
type OrderStatus = 'Preparing' | 'Out for Delivery' | 'Delivered';

const BOOKINGS_STORAGE_KEY = 'goKitchenArtisanBookings';

const App: React.FC = () => {
    const [menuItems, setMenuItems] = useState<MenuItemData[]>(INITIAL_MENU_ITEMS);
    const [artisanBookings, setArtisanBookings] = useState<ArtisanBooking[]>(() => {
        try {
            const stored = localStorage.getItem(BOOKINGS_STORAGE_KEY);
            if (stored) {
                const parsed = JSON.parse(stored);
                if (Array.isArray(parsed) && parsed.length > 0) {
                    return parsed;
                }
            }
        } catch (error) {
            console.error('Failed to load artisan bookings from localStorage', error);
        }
        return INITIAL_ARTISAN_BOOKINGS;
    });
    const [cartItems, setCartItems] = useState<CartItem[]>([]);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
    const [isOrderSuccessOpen, setIsOrderSuccessOpen] = useState(false);
    const [orderId, setOrderId] = useState('');
    const [orderStatus, setOrderStatus] = useState<OrderStatus | null>(null);
    const [orderPaymentReceipt, setOrderPaymentReceipt] = useState<OrderPaymentReceipt | null>(null);
    const [currentPage, setCurrentPage] = useState<Page>('home');
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [authModal, setAuthModal] = useState<AuthModalState>(null);
    const [favoriteItems, setFavoriteItems] = useState<string[]>([]);
    const [toastMessage, setToastMessage] = useState<string | null>(null);
    const toastTimerRef = useRef<number | null>(null);
    const orderStatusTimerRef = useRef<number[]>([]);

    useEffect(() => {
        try {
            const storedFavorites = localStorage.getItem('goKitchenFavorites');
            if (storedFavorites) {
                setFavoriteItems(JSON.parse(storedFavorites));
            }
        } catch (error) {
            console.error('Failed to parse favorites from localStorage', error);
        }
    }, []);

    useEffect(() => {
        localStorage.setItem('goKitchenFavorites', JSON.stringify(favoriteItems));
    }, [favoriteItems]);

    useEffect(() => {
        try {
            localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(artisanBookings));
        } catch (error) {
            console.error('Failed to persist artisan bookings', error);
        }
    }, [artisanBookings]);

    const showToast = useCallback((message: string) => {
        if (toastTimerRef.current) {
            clearTimeout(toastTimerRef.current);
        }
        setToastMessage(message);
        toastTimerRef.current = window.setTimeout(() => {
            setToastMessage(null);
        }, 3000);
    }, []);

    const handleToggleFavorite = useCallback(
        (item: MenuItemData) => {
            let message = '';
            setFavoriteItems((prevFavorites) => {
                if (prevFavorites.includes(item.id)) {
                    message = `${item.name} removed from favorites.`;
                    return prevFavorites.filter((id) => id !== item.id);
                } else {
                    message = `${item.name} added to favorites!`;
                    return [...prevFavorites, item.id];
                }
            });
            showToast(message);
        },
        [showToast]
    );

    const handleAddToCart = useCallback((item: MenuItemData) => {
        setCartItems((prevItems) => {
            const existingItem = prevItems.find((cartItem) => cartItem.id === item.id);
            if (existingItem) {
                return prevItems.map((cartItem) =>
                    cartItem.id === item.id
                        ? { ...cartItem, quantity: cartItem.quantity + 1 }
                        : cartItem
                );
            }
            return [...prevItems, { ...item, quantity: 1 }];
        });
        setIsCartOpen(true);
    }, []);

    const handleUpdateQuantity = useCallback((itemId: string, quantity: number) => {
        setCartItems((prevItems) => {
            if (quantity <= 0) {
                return prevItems.filter((item) => item.id !== itemId);
            }
            return prevItems.map((item) =>
                item.id === itemId ? { ...item, quantity } : item
            );
        });
    }, []);

    const handleProceedToCheckout = () => {
        setIsCartOpen(false);
        setIsCheckoutOpen(true);
    };

    const handlePlaceOrder = (receipt: OrderPaymentReceipt) => {
        const newOrderId = Math.random().toString(36).substr(2, 9).toUpperCase();
        setOrderId(newOrderId);
        setOrderStatus('Preparing');
        setOrderPaymentReceipt(receipt);

        orderStatusTimerRef.current.forEach(clearTimeout);
        orderStatusTimerRef.current = [];

        const timer1 = window.setTimeout(() => {
            setOrderStatus('Out for Delivery');
        }, 5000);

        const timer2 = window.setTimeout(() => {
            setOrderStatus('Delivered');
        }, 10000);

        orderStatusTimerRef.current = [timer1, timer2];

        setCartItems([]);
        setIsCheckoutOpen(false);
        setIsOrderSuccessOpen(true);
    };

    const handleCloseSuccessModal = () => {
        setIsOrderSuccessOpen(false);
        setOrderId('');
        setOrderStatus(null);
        setOrderPaymentReceipt(null);
        orderStatusTimerRef.current.forEach(clearTimeout);
        orderStatusTimerRef.current = [];
    };

    const handleCancelOrder = useCallback(() => {
        handleCloseSuccessModal();
        showToast('Your order has been cancelled.');
    }, [showToast]);

    const handleNavigate = (page: Page) => {
        if ((page === 'subscription' || page === 'admin') && !currentUser) {
            setAuthModal('signIn');
            return;
        }
        if (page === 'admin' && !currentUser?.isAdmin && !currentUser?.artisanChefId) {
            showToast('Access Denied: Admin or Chef account required.');
            return;
        }
        setCurrentPage(page);
        window.scrollTo(0, 0);
    };

    const handleSignUp = (user: User) => {
        setCurrentUser(user);
        setAuthModal(null);
    };

    const handleSignIn = (user: Omit<User, 'name'>) => {
        const normalizedEmail = user.email.trim().toLowerCase();
        const isAdmin = normalizedEmail === 'admin@gokitchen.com';
        const matchedChef = INITIAL_ARTISAN_CHEFS.find(
            (chef) => chef.email.toLowerCase() === normalizedEmail
        );
        const name = matchedChef ? matchedChef.name : user.email.split('@')[0];

        setCurrentUser({
            ...user,
            name,
            isAdmin,
            artisanChefId: matchedChef?.id,
        });
        setAuthModal(null);

        if (isAdmin || matchedChef) {
            setCurrentPage('admin');
            window.scrollTo(0, 0);
        }
    };

    const handleSignOut = () => {
        setCurrentUser(null);
        if (currentPage === 'subscription' || currentPage === 'admin') {
            setCurrentPage('home');
        }
    };

    const handleAddItem = (item: Omit<MenuItemData, 'id' | 'reviews'>) => {
        const newItem: MenuItemData = {
            id: `gok-${Date.now()}`,
            reviews: [],
            ...item,
        };
        setMenuItems((prevItems) => [...prevItems, newItem]);
        showToast(`${newItem.name} added to menu!`);
        handleNavigate('menu');
    };

    const handleUpdateMenuItems = useCallback(
        (updatedItems: MenuItemData[]) => {
            setMenuItems(updatedItems);
            showToast('Menu stock status has been updated.');
        },
        [showToast]
    );

    const handleCreateArtisanBooking = useCallback(
        (bookingData: Omit<ArtisanBooking, 'id' | 'status' | 'createdAt'>): ArtisanBooking => {
            const newBooking: ArtisanBooking = {
                ...bookingData,
                id: `ART-${Math.floor(1050 + Math.random() * 8900)}`,
                status: 'Pending',
                createdAt: new Date().toISOString(),
            };
            setArtisanBookings((prev) => [newBooking, ...prev]);
            showToast(`Booking request #${newBooking.id} sent to ${newBooking.chefName}!`);
            return newBooking;
        },
        [showToast]
    );

    const handleUpdateBookingStatus = useCallback(
        (bookingId: string, status: ArtisanBookingStatus) => {
            setArtisanBookings((prev) =>
                prev.map((booking) =>
                    booking.id === bookingId ? { ...booking, status } : booking
                )
            );
            showToast(`Booking #${bookingId} marked as ${status}.`);
        },
        [showToast]
    );

    const totalCartItems = useMemo(() => {
        return cartItems.reduce((total, item) => total + item.quantity, 0);
    }, [cartItems]);

    return (
        <div className="min-h-screen font-sans text-brand-dark bg-brand-light flex flex-col">
            <Header
                cartItemCount={totalCartItems}
                onCartClick={() => setIsCartOpen(true)}
                onNavigate={handleNavigate}
                currentPage={currentPage}
                currentUser={currentUser}
                onSignInClick={() => setAuthModal('signIn')}
                onSignUpClick={() => setAuthModal('signUp')}
                onSignOut={handleSignOut}
            />

            <main className="flex-grow">
                {currentPage === 'home' && (
                    <HomePage
                        menuItems={menuItems}
                        onAddToCart={handleAddToCart}
                        onNavigateToMenu={() => handleNavigate('menu')}
                        onNavigateToArtisans={() => handleNavigate('artisans')}
                        favoriteItems={favoriteItems}
                        onToggleFavorite={handleToggleFavorite}
                    />
                )}
                {currentPage === 'menu' && (
                    <MenuPage
                        menuItems={menuItems}
                        onAddToCart={handleAddToCart}
                        favoriteItems={favoriteItems}
                        onToggleFavorite={handleToggleFavorite}
                    />
                )}
                {currentPage === 'artisans' && (
                    <ArtisansPage
                        chefs={INITIAL_ARTISAN_CHEFS}
                        currentUser={currentUser}
                        onCreateBooking={handleCreateArtisanBooking}
                        onNavigateToArtisanLogin={() => handleNavigate('artisanLogin')}
                    />
                )}
                {currentPage === 'artisanLogin' && (
                    <ArtisanLoginPage
                        chefs={INITIAL_ARTISAN_CHEFS}
                        artisanBookings={artisanBookings}
                        currentUser={currentUser}
                        onChefSignIn={(email) => handleSignIn({ email })}
                        onNavigate={handleNavigate}
                        onSignOut={handleSignOut}
                    />
                )}
                {currentPage === 'subscription' && <SubscriptionPage />}
                {currentPage === 'blog' && <BlogPage />}
                {currentPage === 'about' && <AboutPage />}
                {currentPage === 'admin' &&
                    currentUser &&
                    (currentUser.isAdmin || currentUser.artisanChefId) && (
                        <AdminPage
                            currentUser={currentUser}
                            menuItems={menuItems}
                            onAddItem={handleAddItem}
                            onUpdateItems={handleUpdateMenuItems}
                            artisanBookings={artisanBookings}
                            onUpdateBookingStatus={handleUpdateBookingStatus}
                        />
                    )}
            </main>

            <Footer onNavigate={handleNavigate} />

            <Cart
                isOpen={isCartOpen}
                onClose={() => setIsCartOpen(false)}
                items={cartItems}
                onUpdateQuantity={handleUpdateQuantity}
                onProceedToCheckout={handleProceedToCheckout}
            />

            <Checkout
                isOpen={isCheckoutOpen}
                onClose={() => setIsCheckoutOpen(false)}
                items={cartItems}
                onSubmit={handlePlaceOrder}
            />

            <OrderSuccess
                isOpen={isOrderSuccessOpen}
                onClose={handleCloseSuccessModal}
                orderNumber={orderId}
                orderStatus={orderStatus}
                paymentReceipt={orderPaymentReceipt}
                onCancelOrder={handleCancelOrder}
            />

            <AuthModal
                isOpen={!!authModal}
                mode={authModal || 'signIn'}
                onClose={() => setAuthModal(null)}
                onSignIn={handleSignIn}
                onSignUp={handleSignUp}
                onSwitchMode={(newMode) => setAuthModal(newMode)}
            />

            <Chatbot currentUser={currentUser} />
            <OfflineIndicator />

            {toastMessage && (
                <div className="fixed bottom-24 right-6 bg-brand-dark text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-pop">
                    <div className="flex items-center gap-3">
                        {toastMessage.includes('cancelled') ? (
                            <CloseIcon className="h-5 w-5 text-red-400" />
                        ) : (
                            <StarFilledIcon className="h-5 w-5 text-brand-primary" />
                        )}
                        <span>{toastMessage}</span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default App;