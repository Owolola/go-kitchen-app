import React, { useState, useEffect, useMemo } from 'react';
import { CartItem, PaymentMethod } from '../../types';
import CloseIcon from './CloseIcon';
import PaymentMethodSelector, {
    INITIAL_PAYMENT_STATE,
    PaymentFormState,
    getPaymentMethodLabel,
    validatePaymentState,
} from '../PaymentMethodSelector';

export interface OrderPaymentReceipt {
    total: number;
    paymentMethod: PaymentMethod;
    paymentLabel: string;
    reference: string;
    isPaid: boolean;
}

interface CheckoutProps {
    isOpen: boolean;
    onClose: () => void;
    items: CartItem[];
    onSubmit: (receipt: OrderPaymentReceipt) => void;
}

const Checkout: React.FC<CheckoutProps> = ({ isOpen, onClose, items, onSubmit }) => {
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [address, setAddress] = useState('');
    const [paymentState, setPaymentState] = useState<PaymentFormState>({
        ...INITIAL_PAYMENT_STATE,
        method: 'delivery',
    });
    const [errorMessage, setErrorMessage] = useState('');

    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const referenceCode = useMemo(
        () => `GK-${Math.floor(100000 + Math.random() * 899999)}`,
        [isOpen]
    );

    useEffect(() => {
        if (!isOpen) {
            setName('');
            setPhone('');
            setAddress('');
            setPaymentState({ ...INITIAL_PAYMENT_STATE, method: 'delivery' });
            setErrorMessage('');
        }
    }, [isOpen]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!name.trim()) {
            setErrorMessage('Please enter your full name.');
            return;
        }
        if (phone.trim().length < 10) {
            setErrorMessage('Please enter a valid contact phone number.');
            return;
        }
        if (address.trim().length < 10) {
            setErrorMessage('Please enter a complete delivery address (at least 10 characters).');
            return;
        }

        const paymentError = validatePaymentState(paymentState);
        if (paymentError) {
            setErrorMessage(paymentError);
            return;
        }

        setErrorMessage('');
        onSubmit({
            total: subtotal,
            paymentMethod: paymentState.method,
            paymentLabel: getPaymentMethodLabel(paymentState.method, paymentState),
            reference: referenceCode,
            isPaid: paymentState.method !== 'delivery',
        });
    };

    if (!isOpen) return null;

    const getButtonText = () => {
        if (paymentState.method === 'delivery') {
            return `Place Order · ₦${subtotal.toLocaleString()} on Delivery`;
        }
        if (paymentState.method === 'transfer') {
            return `Confirm Transfer · ₦${subtotal.toLocaleString()}`;
        }
        return `Pay ₦${subtotal.toLocaleString()}`;
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[95vh] flex flex-col">
                <div className="flex justify-between items-center p-6 border-b sticky top-0 bg-white rounded-t-xl">
                    <h2 className="text-2xl font-bold" style={{ fontFamily: "'Playfair Display', serif" }}>
                        Checkout
                    </h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800" aria-label="Close checkout">
                        <CloseIcon className="h-6 w-6" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="flex-grow overflow-y-auto">
                    <div className="p-6 space-y-6">
                        {errorMessage && (
                            <div role="alert" className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
                                {errorMessage}
                            </div>
                        )}

                        <div>
                            <h3 className="text-lg font-semibold mb-3">Delivery Information</h3>
                            <div className="space-y-3">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label htmlFor="checkout-name" className="block text-sm font-medium text-gray-700 mb-1">
                                            Full Name
                                        </label>
                                        <input
                                            type="text"
                                            id="checkout-name"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="checkout-phone" className="block text-sm font-medium text-gray-700 mb-1">
                                            Phone Number
                                        </label>
                                        <input
                                            type="tel"
                                            id="checkout-phone"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            placeholder="+234 800 000 0000"
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary"
                                            required
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label htmlFor="checkout-address" className="block text-sm font-medium text-gray-700 mb-1">
                                        Delivery Address
                                    </label>
                                    <textarea
                                        id="checkout-address"
                                        rows={2}
                                        value={address}
                                        onChange={(e) => setAddress(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <div>
                            <h3 className="text-lg font-semibold mb-3">Payment Method</h3>
                            <PaymentMethodSelector
                                amount={subtotal}
                                state={paymentState}
                                onChange={setPaymentState}
                                allowPayOnDelivery={true}
                                deliveryLabel="Pay on Delivery (Cash or POS)"
                                referenceCode={referenceCode}
                            />
                        </div>
                    </div>

                    <div className="p-6 bg-gray-50 rounded-b-xl sticky bottom-0 border-t">
                        <div className="flex justify-between items-center text-xl font-bold mb-4">
                            <span>Total</span>
                            <span className="tabular-nums">₦{subtotal.toLocaleString()}</span>
                        </div>
                        <button
                            type="submit"
                            className="w-full bg-brand-primary text-white font-bold py-3 rounded-lg hover:bg-amber-600 transition-colors"
                        >
                            {getButtonText()}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Checkout;