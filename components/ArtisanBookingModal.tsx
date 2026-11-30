import React, { useState, useEffect, useMemo } from 'react';
import { ArtisanBooking, ArtisanChef, User } from '../types';
import CloseIcon from './icons/CloseIcon';
import PaymentMethodSelector, {
    INITIAL_PAYMENT_STATE,
    PaymentFormState,
    getPaymentMethodLabel,
    validatePaymentState,
} from './PaymentMethodSelector';

interface ArtisanBookingModalProps {
    chef: ArtisanChef | null;
    isOpen: boolean;
    onClose: () => void;
    currentUser: User | null;
    onCreateBooking: (booking: Omit<ArtisanBooking, 'id' | 'status' | 'createdAt'>) => ArtisanBooking;
}

const OCCASION_OPTIONS = [
    'Intimate Dinner Party',
    'Family Celebration',
    'Anniversary or Date Night',
    'Weekend Terrace Grill',
    'Weekly In-Home Meal Prep',
];

const ArtisanBookingModal: React.FC<ArtisanBookingModalProps> = ({
    chef,
    isOpen,
    onClose,
    currentUser,
    onCreateBooking,
}) => {
    const [customerName, setCustomerName] = useState('');
    const [customerEmail, setCustomerEmail] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [address, setAddress] = useState('');
    const [eventDate, setEventDate] = useState('');
    const [eventTime, setEventTime] = useState('18:30');
    const [guestCount, setGuestCount] = useState(4);
    const [occasion, setOccasion] = useState(OCCASION_OPTIONS[0]);
    const [dietaryNotes, setDietaryNotes] = useState('');
    const [paymentState, setPaymentState] = useState<PaymentFormState>(INITIAL_PAYMENT_STATE);
    const [errorMessage, setErrorMessage] = useState('');
    const [confirmedBooking, setConfirmedBooking] = useState<ArtisanBooking | null>(null);

    const minDate = useMemo(() => {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        return tomorrow.toISOString().split('T')[0];
    }, []);

    const referenceCode = useMemo(
        () => `GK-ART-${Math.floor(10000 + Math.random() * 89999)}`,
        [isOpen, chef]
    );

    useEffect(() => {
        if (isOpen) {
            setCustomerName(currentUser?.name || '');
            setCustomerEmail(currentUser?.email || '');
            setCustomerPhone('');
            setAddress('');
            setEventDate(minDate);
            setEventTime('18:30');
            setGuestCount(4);
            setOccasion(OCCASION_OPTIONS[0]);
            setDietaryNotes('');
            setPaymentState(INITIAL_PAYMENT_STATE);
            setErrorMessage('');
            setConfirmedBooking(null);
        }
    }, [isOpen, currentUser, chef, minDate]);

    if (!isOpen || !chef) return null;

    const extraGuests = Math.max(0, guestCount - 4);
    const totalAmount = chef.baseRate + extraGuests * chef.extraGuestRate;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (
            !customerName.trim() ||
            !customerEmail.trim() ||
            !customerPhone.trim() ||
            !address.trim() ||
            !eventDate
        ) {
            setErrorMessage('Please complete all required booking details.');
            return;
        }
        if (guestCount < 1 || guestCount > chef.maxGuests) {
            setErrorMessage(`Guest count must be between 1 and ${chef.maxGuests}.`);
            return;
        }

        const paymentError = validatePaymentState(paymentState);
        if (paymentError) {
            setErrorMessage(paymentError);
            return;
        }

        setErrorMessage('');
        const created = onCreateBooking({
            chefId: chef.id,
            chefName: chef.name,
            customerName: customerName.trim(),
            customerEmail: customerEmail.trim(),
            customerPhone: customerPhone.trim(),
            address: address.trim(),
            eventDate,
            eventTime,
            guestCount,
            occasion,
            dietaryNotes: dietaryNotes.trim(),
            totalAmount,
            paymentMethod: paymentState.method,
            paymentStatus: paymentState.method === 'delivery' ? 'Pay on Arrival' : 'Paid',
        });
        setConfirmedBooking(created);
    };

    return (
        <div
            className="fixed inset-0 bg-black/60 z-50 flex justify-center items-center p-4 overflow-y-auto"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby="artisan-booking-title"
        >
            <div
                className="bg-white rounded-xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white z-10">
                    <div>
                        <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                            {chef.specialty}
                        </p>
                        <h2
                            id="artisan-booking-title"
                            className="text-2xl font-bold text-brand-dark"
                            style={{ fontFamily: "'Playfair Display', serif" }}
                        >
                            {confirmedBooking ? 'Chef Request Submitted' : `Book ${chef.name}`}
                        </h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-700 p-1 rounded-lg transition-colors"
                        aria-label="Close booking modal"
                    >
                        <CloseIcon className="h-6 w-6" />
                    </button>
                </div>

                {confirmedBooking ? (
                    <div className="p-6 space-y-5">
                        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                            <p className="text-sm font-semibold text-emerald-900">
                                Booking Reference #{confirmedBooking.id} — Status: {confirmedBooking.status}
                            </p>
                            <p className="text-sm text-emerald-800 mt-1">
                                {confirmedBooking.chefName} has received your in-home cooking request and will confirm availability shortly.
                            </p>
                        </div>

                        <div className="border border-gray-200 rounded-lg p-4 space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-500">Event Date & Time</span>
                                <span className="font-medium text-brand-dark tabular-nums">
                                    {confirmedBooking.eventDate} at {confirmedBooking.eventTime}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Guests</span>
                                <span className="font-medium text-brand-dark tabular-nums">
                                    {confirmedBooking.guestCount} guests
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Location</span>
                                <span className="font-medium text-brand-dark text-right max-w-[60%]">
                                    {confirmedBooking.address}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Payment</span>
                                <span className="font-medium text-brand-dark">
                                    {confirmedBooking.paymentMethod
                                        ? getPaymentMethodLabel(confirmedBooking.paymentMethod, paymentState)
                                        : 'Pay on Arrival'}{' '}
                                    ({confirmedBooking.paymentStatus || 'Pay on Arrival'})
                                </span>
                            </div>
                            <div className="flex justify-between pt-2 border-t border-gray-200">
                                <span className="font-semibold text-brand-dark">Total</span>
                                <span className="font-bold text-brand-dark tabular-nums">
                                    ₦{confirmedBooking.totalAmount.toLocaleString()}
                                </span>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={onClose}
                            className="w-full bg-brand-primary text-white font-semibold py-3 rounded-lg hover:bg-amber-600 transition-colors"
                        >
                            Done
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="p-6 space-y-4">
                        {errorMessage && (
                            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
                                {errorMessage}
                            </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="booking-name" className="block text-sm font-medium text-gray-700 mb-1">
                                    Full Name
                                </label>
                                <input
                                    id="booking-name"
                                    type="text"
                                    value={customerName}
                                    onChange={(e) => setCustomerName(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary"
                                    required
                                />
                            </div>
                            <div>
                                <label htmlFor="booking-email" className="block text-sm font-medium text-gray-700 mb-1">
                                    Email Address
                                </label>
                                <input
                                    id="booking-email"
                                    type="email"
                                    value={customerEmail}
                                    onChange={(e) => setCustomerEmail(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary"
                                    required
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="booking-phone" className="block text-sm font-medium text-gray-700 mb-1">
                                    Phone Number
                                </label>
                                <input
                                    id="booking-phone"
                                    type="tel"
                                    value={customerPhone}
                                    onChange={(e) => setCustomerPhone(e.target.value)}
                                    placeholder="+234 800 000 0000"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary"
                                    required
                                />
                            </div>
                            <div>
                                <label htmlFor="booking-occasion" className="block text-sm font-medium text-gray-700 mb-1">
                                    Occasion
                                </label>
                                <select
                                    id="booking-occasion"
                                    value={occasion}
                                    onChange={(e) => setOccasion(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-brand-primary"
                                >
                                    {OCCASION_OPTIONS.map((opt) => (
                                        <option key={opt} value={opt}>
                                            {opt}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div>
                            <label htmlFor="booking-address" className="block text-sm font-medium text-gray-700 mb-1">
                                Home Kitchen Address
                            </label>
                            <input
                                id="booking-address"
                                type="text"
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                                placeholder="Street address, neighborhood, Lagos"
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary"
                                required
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div>
                                <label htmlFor="booking-date" className="block text-sm font-medium text-gray-700 mb-1">
                                    Date
                                </label>
                                <input
                                    id="booking-date"
                                    type="date"
                                    min={minDate}
                                    value={eventDate}
                                    onChange={(e) => setEventDate(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary"
                                    required
                                />
                            </div>
                            <div>
                                <label htmlFor="booking-time" className="block text-sm font-medium text-gray-700 mb-1">
                                    Start Time
                                </label>
                                <input
                                    id="booking-time"
                                    type="time"
                                    value={eventTime}
                                    onChange={(e) => setEventTime(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary"
                                    required
                                />
                            </div>
                            <div>
                                <label htmlFor="booking-guests" className="block text-sm font-medium text-gray-700 mb-1">
                                    Guests (max {chef.maxGuests})
                                </label>
                                <input
                                    id="booking-guests"
                                    type="number"
                                    min={1}
                                    max={chef.maxGuests}
                                    value={guestCount}
                                    onChange={(e) =>
                                        setGuestCount(
                                            Math.max(1, Math.min(chef.maxGuests, Number(e.target.value) || 1))
                                        )
                                    }
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-brand-primary"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="booking-notes" className="block text-sm font-medium text-gray-700 mb-1">
                                Menu Preferences & Dietary Notes
                            </label>
                            <textarea
                                id="booking-notes"
                                rows={2}
                                value={dietaryNotes}
                                onChange={(e) => setDietaryNotes(e.target.value)}
                                placeholder="Allergies, preferred dishes, spice level, or kitchen equipment notes..."
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary"
                            />
                        </div>

                        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-sm space-y-1.5">
                            <div className="flex justify-between text-gray-600">
                                <span>Base chef session (up to 4 guests)</span>
                                <span className="tabular-nums">₦{chef.baseRate.toLocaleString()}</span>
                            </div>
                            {extraGuests > 0 && (
                                <div className="flex justify-between text-gray-600">
                                    <span>
                                        Extra guests ({extraGuests} × ₦{chef.extraGuestRate.toLocaleString()})
                                    </span>
                                    <span className="tabular-nums">
                                        ₦{(extraGuests * chef.extraGuestRate).toLocaleString()}
                                    </span>
                                </div>
                            )}
                            <div className="flex justify-between font-bold text-brand-dark pt-2 border-t border-gray-200 text-base">
                                <span>Total Estimate</span>
                                <span className="tabular-nums">₦{totalAmount.toLocaleString()}</span>
                            </div>
                        </div>

                        <div>
                            <p className="text-sm font-semibold text-brand-dark mb-2">Payment Option</p>
                            <PaymentMethodSelector
                                amount={totalAmount}
                                state={paymentState}
                                onChange={setPaymentState}
                                allowPayOnDelivery={true}
                                deliveryLabel="Pay Chef on Arrival (Cash or POS)"
                                referenceCode={referenceCode}
                            />
                        </div>

                        <div className="flex justify-end gap-3 pt-2">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-6 py-2.5 text-sm font-semibold text-white bg-brand-secondary rounded-lg hover:bg-emerald-600 transition-colors"
                            >
                                {paymentState.method === 'delivery'
                                    ? 'Confirm Chef Request'
                                    : `Pay ₦${totalAmount.toLocaleString()} & Book`}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};

export default ArtisanBookingModal;
