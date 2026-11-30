import React from 'react';
import { DietaryTag } from '../../types';

interface DietaryTagIconProps {
    tag: DietaryTag;
    className?: string;
}

const DietaryTagIcon: React.FC<DietaryTagIconProps> = ({ tag, className = 'w-3.5 h-3.5' }) => {
    if (tag === 'Vegetarian') {
        return (
            <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
            </svg>
        );
    }

    if (tag === 'Gluten-Free') {
        return (
            <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="m9 12 2 2 4-4" />
            </svg>
        );
    }

    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 2c1.5 3.5 4 5.5 4 9a4 4 0 1 1-8 0c0-1.5.5-3 1.5-4.5.3 1.2 1 2 2 2.5C11 6.5 11.3 4.2 12 2Z" />
        </svg>
    );
};

export default DietaryTagIcon;
