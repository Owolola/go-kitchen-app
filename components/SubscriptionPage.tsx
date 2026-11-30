import React, { useState, useMemo } from 'react';
import StarIcon from './icons/StarIcon';
import TruckIcon from './icons/TruckIcon';
import LeafIcon from './icons/LeafIcon';
import WhatsAppIcon from './icons/WhatsAppIcon';
import EmailIcon from './icons/EmailIcon';
import CloseIcon from './icons/CloseIcon';
import PaymentMethodSelector, {
    INITIAL_PAYMENT_STATE,
    PaymentFormState,
    getPaymentMethodLabel,
    validatePaymentState,
} from './PaymentMethodSelector';

interface SubscriptionPlan {
    name: string;
    price: number;
    tagline: string;
    features: string[];
    featured?: boolean;
}

const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
    {
        name: 'Weekly Taster',
        price: 80000,
        tagline: 'Perfect for the busy individual.',
        features: ['3 Meals Per Week', 'Standard Delivery', 'Choose from our weekly menu'],
    },
    {
        name: 'Monthly Feast',
        price: 150000,
        tagline: 'The ideal choice for couples or foodies.',
        features: ['5 Meals Per Week', 'Free Priority Delivery', 'Full menu access + specials'],
        featured: true,
    },
    {
        name: 'Gourmet Explorer',
        price: 250000,
        tagline: "For the ultimate food lover's experience.",
        features: [
            '7 Meals Per Week + Desserts',
            'Free Priority Delivery',
            'Exclusive access to new dishes',
        ],
    },
];

const SubscriptionPage: React.FC = () => {
    const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
    const [paymentState, setPaymentState] = useState<PaymentFormState>(INITIAL_PAYMENT_STATE);
    const [subscriberEmail, setSubscriberEmail] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [confirmedPlan, setConfirmedPlan] = useState<{
        planName: string;
        amount: number;
        methodLabel: string;
        reference: string;
    } | null>(null);

    const referenceCode = useMemo(
        () => `GK-SUB-${Math.floor(10000 + Math.random() * 89999)}`,
        [selectedPlan]
    );

    const openPaymentModal = (plan: SubscriptionPlan) => {
        setSelectedPlan(plan);
        setPaymentState(INITIAL_PAYMENT_STATE);
        setSubscriberEmail('');
        setErrorMessage('');
        setConfirmedPlan(null);
    };

    const handlePaySubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedPlan) return;
        if (!subscriberEmail.trim()) {
            setErrorMessage('Please enter your email address for subscription confirmation.');
            return;
        }
        const paymentError = validatePaymentState(paymentState);
        if (paymentError) {
            setErrorMessage(paymentError);
            return;
        }

        setErrorMessage('');
        setConfirmedPlan({
            planName: selectedPlan.name,
            amount: selectedPlan.price,
            methodLabel: getPaymentMethodLabel(paymentState.method, paymentState),
            reference: referenceCode,
        });
    };

    const contactLinks = (plan: SubscriptionPlan) => {
        const whatsappUrl = `https://wa.me/2348187924887?text=Hello,%20I'm%20interested%20in%20the%20${encodeURIComponent(plan.name)}%20subscription%20plan.`;
        const emailUrl = `mailto:owololagabriel@gmail.com?subject=Subscription%20Inquiry:%20${encodeURIComponent(plan.name)}&body=Hello,%20I'd%20like%20to%20know%20more%20about%20the%20${encodeURIComponent(plan.name)}%20subscription%20plan.`;

        const secondaryBtn =
            'flex-1 flex items-center justify-center gap-1.5 font-semibold py-2.5 px-3 rounded-lg transition-colors text-xs';

        return (
            <div className="w-full mt-auto space-y-2.5">
                <button
                    type="button"
                    onClick={() => openPaymentModal(plan)}
                    className="w-full bg-brand-primary text-white font-bold py-3 rounded-lg hover:bg-amber-600 transition-colors"
                >
                    Subscribe & Pay ₦{plan.price.toLocaleString()}
                </button>
                <div className="flex gap-2">
                    <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`${secondaryBtn} bg-green-600 text-white hover:bg-green-700`}
                    >
                        <WhatsAppIcon className="h-4 w-4" />
                        WhatsApp
                    </a>
                    <a
                        href={emailUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`${secondaryBtn} ${
                            plan.featured
                                ? 'bg-white/15 text-white hover:bg-white/25'
                                : 'bg-gray-600 text-white hover:bg-gray-700'
                        }`}
                    >
                        <EmailIcon className="h-4 w-4" />
                        Email
                    </a>
                </div>
            </div>
        );
    };

    return (
        <div className="animate-fade-in">
            <section className="bg-brand-dark text-white text-center py-20 px-4">
                <div className="container mx-auto">
                    <h1
                        className="text-5xl md:text-6xl font-bold mb-4"
                        style={{ fontFamily: "'Playfair Display', serif" }}
                    >
                        Join Our Culinary Club
                    </h1>
                    <p className="text-lg md:text-xl text-gray-300 max-w-3xl mx-auto">
                        Never worry about what's for dinner again. Get delicious, chef-prepared meals delivered right to your door.
                    </p>
                </div>
            </section>

            <section className="container mx-auto px-4 py-16">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch">
                    {SUBSCRIPTION_PLANS.map((plan) => {
                        const isFeatured = Boolean(plan.featured);
                        return (
                            <div
                                key={plan.name}
                                className={
                                    isFeatured
                                        ? 'bg-brand-dark text-white rounded-lg shadow-2xl p-8 flex flex-col text-center transform lg:scale-105 z-10 border-t-4 border-brand-primary'
                                        : 'bg-white rounded-lg shadow-lg p-8 flex flex-col text-center transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 border-t-4 border-transparent hover:border-brand-secondary'
                                }
                            >
                                {isFeatured && (
                                    <span className="text-xs font-bold uppercase tracking-wider text-amber-400 mb-3">
                                        Most Popular
                                    </span>
                                )}
                                <h2
                                    className="text-3xl font-bold mb-2"
                                    style={{ fontFamily: "'Playfair Display', serif" }}
                                >
                                    {plan.name}
                                </h2>
                                <p className={isFeatured ? 'text-gray-300 mb-6' : 'text-gray-500 mb-6'}>
                                    {plan.tagline}
                                </p>
                                <p
                                    className={`text-4xl font-bold mb-4 tabular-nums ${
                                        isFeatured ? 'text-white' : 'text-brand-dark'
                                    }`}
                                >
                                    ₦{plan.price.toLocaleString()}
                                    <span
                                        className={`text-base font-normal ${
                                            isFeatured ? 'text-gray-400' : 'text-gray-500'
                                        }`}
                                    >
                                        /mo
                                    </span>
                                </p>
                                <ul className="text-left space-y-4 mb-8 flex-grow">
                                    {plan.features.map((feature, idx) => (
                                        <li key={feature} className="flex items-center text-sm">
                                            {idx === 0 && (
                                                <LeafIcon
                                                    className={`h-5 w-5 mr-3 shrink-0 ${
                                                        isFeatured ? 'text-brand-primary' : 'text-brand-secondary'
                                                    }`}
                                                />
                                            )}
                                            {idx === 1 && (
                                                <TruckIcon
                                                    className={`h-5 w-5 mr-3 shrink-0 ${
                                                        isFeatured ? 'text-brand-primary' : 'text-brand-secondary'
                                                    }`}
                                                />
                                            )}
                                            {idx === 2 && (
                                                <StarIcon
                                                    className={`h-5 w-5 mr-3 shrink-0 ${
                                                        isFeatured ? 'text-brand-primary' : 'text-brand-secondary'
                                                    }`}
                                                />
                                            )}
                                            <span>{feature}</span>
                                        </li>
                                    ))}
                                </ul>
                                {contactLinks(plan)}
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Subscription Payment Modal */}
            {selectedPlan && (
                <div
                    className="fixed inset-0 bg-black/60 z-50 flex justify-center items-center p-4 overflow-y-auto"
                    onClick={() => setSelectedPlan(null)}
                    role="dialog"
                    aria-modal="true"
                >
                    <div
                        className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white z-10">
                            <div>
                                <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                                    Monthly Meal Subscription
                                </p>
                                <h2
                                    className="text-2xl font-bold text-brand-dark"
                                    style={{ fontFamily: "'Playfair Display', serif" }}
                                >
                                    {confirmedPlan ? 'Subscription Active' : selectedPlan.name}
                                </h2>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedPlan(null)}
                                className="text-gray-400 hover:text-gray-700 p-1 rounded-lg"
                                aria-label="Close subscription payment modal"
                            >
                                <CloseIcon className="h-6 w-6" />
                            </button>
                        </div>

                        {confirmedPlan ? (
                            <div className="p-6 space-y-4">
                                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 text-sm text-emerald-900">
                                    <p className="font-semibold">
                                        {confirmedPlan.planName} Activated — Ref #{confirmedPlan.reference}
                                    </p>
                                    <p className="mt-1 text-emerald-800">
                                        Payment of ₦{confirmedPlan.amount.toLocaleString()} via{' '}
                                        {confirmedPlan.methodLabel} has been recorded. Your meal schedule email is on its way.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setSelectedPlan(null)}
                                    className="w-full bg-brand-primary text-white font-semibold py-3 rounded-lg hover:bg-amber-600 transition-colors"
                                >
                                    Done
                                </button>
                            </div>
                        ) : (
                            <form onSubmit={handlePaySubmit} className="p-6 space-y-4">
                                {errorMessage && (
                                    <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
                                        {errorMessage}
                                    </div>
                                )}

                                <div>
                                    <label htmlFor="sub-email" className="block text-sm font-medium text-gray-700 mb-1">
                                        Confirmation Email Address
                                    </label>
                                    <input
                                        id="sub-email"
                                        type="email"
                                        value={subscriberEmail}
                                        onChange={(e) => setSubscriberEmail(e.target.value)}
                                        placeholder="you@example.com"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary"
                                        required
                                    />
                                </div>

                                <div>
                                    <p className="text-sm font-semibold text-brand-dark mb-2">
                                        Select Payment Option
                                    </p>
                                    <PaymentMethodSelector
                                        amount={selectedPlan.price}
                                        state={paymentState}
                                        onChange={setPaymentState}
                                        allowPayOnDelivery={false}
                                        referenceCode={referenceCode}
                                    />
                                </div>

                                <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                                    <span className="font-semibold text-brand-dark">Monthly Total</span>
                                    <span className="text-xl font-bold text-brand-dark tabular-nums">
                                        ₦{selectedPlan.price.toLocaleString()}
                                    </span>
                                </div>

                                <button
                                    type="submit"
                                    className="w-full bg-brand-secondary text-white font-bold py-3 rounded-lg hover:bg-emerald-600 transition-colors"
                                >
                                    Pay ₦{selectedPlan.price.toLocaleString()} Now
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default SubscriptionPage;