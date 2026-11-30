import React from 'react';
import { PaymentMethod } from '../types';
import CreditCardIcon from './icons/CreditCardIcon';
import DevicePhoneMobileIcon from './icons/DevicePhoneMobileIcon';

export interface PaymentFormState {
    method: PaymentMethod;
    cardNumber: string;
    expiryDate: string;
    cvc: string;
    transferSenderName: string;
    mobileProvider: string;
    mobilePhone: string;
    ussdBank: string;
}

export const INITIAL_PAYMENT_STATE: PaymentFormState = {
    method: 'card',
    cardNumber: '',
    expiryDate: '',
    cvc: '',
    transferSenderName: '',
    mobileProvider: 'OPay',
    mobilePhone: '',
    ussdBank: 'GTBank (*737#)',
};

const MOBILE_PROVIDERS = ['OPay', 'PalmPay', 'Kuda', 'Moniepoint'];

const USSD_BANKS = [
    { label: 'GTBank (*737#)', prefix: '*737*000*' },
    { label: 'Access Bank (*901#)', prefix: '*901*000*' },
    { label: 'Zenith Bank (*966#)', prefix: '*966*000*' },
    { label: 'UBA (*919#)', prefix: '*919*000*' },
];

export function getPaymentMethodLabel(method: PaymentMethod, state?: PaymentFormState): string {
    switch (method) {
        case 'card':
            return 'Debit / Credit Card';
        case 'transfer':
            return 'Bank Transfer';
        case 'mobile':
            return state?.mobileProvider ? `Mobile Wallet (${state.mobileProvider})` : 'Mobile Wallet';
        case 'ussd':
            return state?.ussdBank ? `USSD (${state.ussdBank.split(' ')[0]})` : 'USSD Transfer';
        case 'delivery':
            return 'Pay on Delivery / Arrival';
    }
}

export function validatePaymentState(state: PaymentFormState): string | null {
    if (state.method === 'card') {
        const digits = state.cardNumber.replace(/\s+/g, '');
        if (digits.length < 12) {
            return 'Please enter a valid card number.';
        }
        if (!/^\d{2}\/\d{2}$/.test(state.expiryDate.trim())) {
            return 'Please enter card expiry in MM/YY format.';
        }
        if (state.cvc.trim().length < 3) {
            return 'Please enter a valid 3 or 4 digit CVC.';
        }
    } else if (state.method === 'transfer') {
        if (state.transferSenderName.trim().length < 2) {
            return 'Please enter the sender name for bank transfer verification.';
        }
    } else if (state.method === 'mobile') {
        if (state.mobilePhone.trim().length < 10) {
            return 'Please enter the phone number linked to your mobile wallet.';
        }
    }
    return null;
}

interface PaymentMethodSelectorProps {
    amount: number;
    state: PaymentFormState;
    onChange: (next: PaymentFormState) => void;
    allowPayOnDelivery?: boolean;
    deliveryLabel?: string;
    referenceCode: string;
}

const PaymentMethodSelector: React.FC<PaymentMethodSelectorProps> = ({
    amount,
    state,
    onChange,
    allowPayOnDelivery = true,
    deliveryLabel = 'Pay on Delivery (Cash or POS)',
    referenceCode,
}) => {
    const update = (patch: Partial<PaymentFormState>) => {
        onChange({ ...state, ...patch });
    };

    const optionClasses = (method: PaymentMethod) =>
        `border rounded-lg transition-all ${
            state.method === method
                ? 'bg-amber-50/70 border-brand-primary ring-1 ring-brand-primary'
                : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
        }`;

    const selectedUssd = USSD_BANKS.find((b) => b.label === state.ussdBank) || USSD_BANKS[0];

    return (
        <div className="space-y-3">
            {/* 1. Card Payment */}
            <div className={optionClasses('card')}>
                <button
                    type="button"
                    onClick={() => update({ method: 'card' })}
                    className="w-full flex items-center justify-between p-3.5 text-left"
                >
                    <span className="flex items-center gap-3">
                        <input
                            type="radio"
                            checked={state.method === 'card'}
                            onChange={() => update({ method: 'card' })}
                            className="h-4 w-4 text-brand-primary focus:ring-brand-primary"
                        />
                        <CreditCardIcon className="h-5 w-5 text-gray-600" />
                        <span className="text-sm font-medium text-brand-dark">
                            Pay with Card (Visa, Mastercard, Verve)
                        </span>
                    </span>
                </button>
                {state.method === 'card' && (
                    <div className="px-4 pb-4 pt-1 space-y-3 border-t border-amber-200/60">
                        <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">
                                Card Number
                            </label>
                            <input
                                type="text"
                                value={state.cardNumber}
                                onChange={(e) => update({ cardNumber: e.target.value })}
                                placeholder="5399 8300 0000 0000"
                                className="w-full px-3 py-2 text-sm bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary tabular-nums"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                    Expiry (MM/YY)
                                </label>
                                <input
                                    type="text"
                                    value={state.expiryDate}
                                    onChange={(e) => update({ expiryDate: e.target.value })}
                                    placeholder="08/28"
                                    className="w-full px-3 py-2 text-sm bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary tabular-nums"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                    CVC
                                </label>
                                <input
                                    type="text"
                                    value={state.cvc}
                                    onChange={(e) => update({ cvc: e.target.value })}
                                    placeholder="123"
                                    maxLength={4}
                                    className="w-full px-3 py-2 text-sm bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary tabular-nums"
                                />
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* 2. Instant Bank Transfer */}
            <div className={optionClasses('transfer')}>
                <button
                    type="button"
                    onClick={() => update({ method: 'transfer' })}
                    className="w-full flex items-center justify-between p-3.5 text-left"
                >
                    <span className="flex items-center gap-3">
                        <input
                            type="radio"
                            checked={state.method === 'transfer'}
                            onChange={() => update({ method: 'transfer' })}
                            className="h-4 w-4 text-brand-primary focus:ring-brand-primary"
                        />
                        <svg className="h-5 w-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75} aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M5 10v8m4-8v8m6-8v8m4-8v8M2 18h20M12 3l9 5H3l9-5Z" />
                        </svg>
                        <span className="text-sm font-medium text-brand-dark">
                            Instant Bank Transfer (NIP)
                        </span>
                    </span>
                </button>
                {state.method === 'transfer' && (
                    <div className="px-4 pb-4 pt-2 space-y-3 border-t border-amber-200/60">
                        <div className="bg-white border border-gray-200 rounded-md p-3 text-xs space-y-1">
                            <div className="flex justify-between">
                                <span className="text-gray-500">Bank Name</span>
                                <span className="font-semibold text-brand-dark">Providus Bank</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Account Number</span>
                                <span className="font-mono font-bold text-brand-dark tabular-nums">5400192847</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Account Name</span>
                                <span className="font-semibold text-brand-dark">Go Kitchen Foods Ltd</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Amount & Ref</span>
                                <span className="font-semibold text-brand-secondary tabular-nums">
                                    ₦{amount.toLocaleString()} · {referenceCode}
                                </span>
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">
                                Sender Account Name (after transfer)
                            </label>
                            <input
                                type="text"
                                value={state.transferSenderName}
                                onChange={(e) => update({ transferSenderName: e.target.value })}
                                placeholder="Name on the sending bank account"
                                className="w-full px-3 py-2 text-sm bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary"
                            />
                        </div>
                    </div>
                )}
            </div>

            {/* 3. Mobile Wallet */}
            <div className={optionClasses('mobile')}>
                <button
                    type="button"
                    onClick={() => update({ method: 'mobile' })}
                    className="w-full flex items-center justify-between p-3.5 text-left"
                >
                    <span className="flex items-center gap-3">
                        <input
                            type="radio"
                            checked={state.method === 'mobile'}
                            onChange={() => update({ method: 'mobile' })}
                            className="h-4 w-4 text-brand-primary focus:ring-brand-primary"
                        />
                        <DevicePhoneMobileIcon className="h-5 w-5 text-gray-600" />
                        <span className="text-sm font-medium text-brand-dark">
                            Mobile Wallet (OPay, PalmPay, Kuda, Moniepoint)
                        </span>
                    </span>
                </button>
                {state.method === 'mobile' && (
                    <div className="px-4 pb-4 pt-2 space-y-3 border-t border-amber-200/60">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                    Wallet Provider
                                </label>
                                <select
                                    value={state.mobileProvider}
                                    onChange={(e) => update({ mobileProvider: e.target.value })}
                                    className="w-full px-3 py-2 text-sm bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary"
                                >
                                    {MOBILE_PROVIDERS.map((provider) => (
                                        <option key={provider} value={provider}>
                                            {provider}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                    Wallet Phone Number
                                </label>
                                <input
                                    type="tel"
                                    value={state.mobilePhone}
                                    onChange={(e) => update({ mobilePhone: e.target.value })}
                                    placeholder="+234 800 000 0000"
                                    className="w-full px-3 py-2 text-sm bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary tabular-nums"
                                />
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* 4. USSD Transfer */}
            <div className={optionClasses('ussd')}>
                <button
                    type="button"
                    onClick={() => update({ method: 'ussd' })}
                    className="w-full flex items-center justify-between p-3.5 text-left"
                >
                    <span className="flex items-center gap-3">
                        <input
                            type="radio"
                            checked={state.method === 'ussd'}
                            onChange={() => update({ method: 'ussd' })}
                            className="h-4 w-4 text-brand-primary focus:ring-brand-primary"
                        />
                        <span className="text-xs font-mono font-bold text-gray-700 px-1.5 py-0.5 bg-gray-200 rounded">
                            *#
                        </span>
                        <span className="text-sm font-medium text-brand-dark">USSD Bank Code</span>
                    </span>
                </button>
                {state.method === 'ussd' && (
                    <div className="px-4 pb-4 pt-2 space-y-3 border-t border-amber-200/60">
                        <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">
                                Select Your Bank
                            </label>
                            <select
                                value={state.ussdBank}
                                onChange={(e) => update({ ussdBank: e.target.value })}
                                className="w-full px-3 py-2 text-sm bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary"
                            >
                                {USSD_BANKS.map((bank) => (
                                    <option key={bank.label} value={bank.label}>
                                        {bank.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="bg-white border border-gray-200 rounded-md p-3 text-xs">
                            <p className="text-gray-500">Dial this USSD string on your registered phone:</p>
                            <p className="font-mono font-bold text-sm text-brand-dark mt-1 tabular-nums">
                                {selectedUssd.prefix}
                                {amount}#
                            </p>
                        </div>
                    </div>
                )}
            </div>

            {/* 5. Pay on Delivery / Arrival */}
            {allowPayOnDelivery && (
                <div className={optionClasses('delivery')}>
                    <button
                        type="button"
                        onClick={() => update({ method: 'delivery' })}
                        className="w-full flex items-center justify-between p-3.5 text-left"
                    >
                        <span className="flex items-center gap-3">
                            <input
                                type="radio"
                                checked={state.method === 'delivery'}
                                onChange={() => update({ method: 'delivery' })}
                                className="h-4 w-4 text-brand-primary focus:ring-brand-primary"
                            />
                            <span className="text-sm font-medium text-brand-dark">{deliveryLabel}</span>
                        </span>
                    </button>
                </div>
            )}
        </div>
    );
};

export default PaymentMethodSelector;
