export type DietaryTag = 'Vegetarian' | 'Gluten-Free' | 'Spicy';

export type Page = 'home' | 'menu' | 'artisans' | 'artisanLogin' | 'subscription' | 'blog' | 'about' | 'admin';

export interface NutritionalInfo {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
    sugar: number;
    servingSize: string;
}

export interface Review {
    id: string;
    userName: string;
    rating: number; // 1-5
    comment: string;
}

export interface MenuItemData {
    id: string;
    name: string;
    description: string;
    price: number;
    imageUrl: string;
    category: string;
    reviews: Review[];
    isInStock: boolean;
    dietaryTags: DietaryTag[];
    nutrition: NutritionalInfo;
}

export interface CartItem extends MenuItemData {
    quantity: number;
}

export interface ChatMessage {
    role: 'user' | 'model';
    text: string;
}

export interface BlogPost {
    id: string;
    title: string;
    author: string;
    date: string;
    excerpt: string;
    imageUrl: string;
}

export interface User {
    name: string;
    email: string;
    isAdmin?: boolean;
    artisanChefId?: string;
}

export type ArtisanSpecialty =
    | 'Nigerian Fine Dining'
    | 'Grill & Open-Flame'
    | 'Healthy & Plant-Forward'
    | 'Continental & Pastry';

export interface ArtisanChef {
    id: string;
    name: string;
    email: string;
    title: string;
    specialty: ArtisanSpecialty;
    experienceYears: number;
    location: string;
    rating: number;
    reviewCount: number;
    baseRate: number;
    extraGuestRate: number;
    maxGuests: number;
    imageUrl: string;
    bio: string;
    sampleMenus: string[];
    availableDays: string[];
}

export type ArtisanBookingStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';

export type PaymentMethod = 'card' | 'transfer' | 'mobile' | 'ussd' | 'delivery';

export interface ArtisanBooking {
    id: string;
    chefId: string;
    chefName: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    address: string;
    eventDate: string;
    eventTime: string;
    guestCount: number;
    occasion: string;
    dietaryNotes: string;
    totalAmount: number;
    status: ArtisanBookingStatus;
    paymentMethod?: PaymentMethod;
    paymentStatus?: 'Paid' | 'Pay on Arrival';
    createdAt: string;
}