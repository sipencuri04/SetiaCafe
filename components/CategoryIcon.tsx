'use client';

import { Coffee, CupSoda, Croissant, UtensilsCrossed, Cake, ChefHat } from 'lucide-react';

// Map category names to Lucide icons
const iconMap: Record<string, React.ReactNode> = {
    'Coffee Based': <Coffee size={18} />,
    'Non-Coffee': <CupSoda size={18} />,
    'Snack & Pastry': <Croissant size={18} />,
    'Main Course': <UtensilsCrossed size={18} />,
    'Dessert': <Cake size={18} />,
};

// Default icon if category name doesn't match
const defaultIcon = <ChefHat size={18} />;

export function getCategoryIcon(categoryName: string, size: number = 18): React.ReactNode {
    // Try exact match first
    if (iconMap[categoryName]) return iconMap[categoryName];

    // Try case-insensitive partial match
    const key = Object.keys(iconMap).find(k =>
        categoryName.toLowerCase().includes(k.toLowerCase()) ||
        k.toLowerCase().includes(categoryName.toLowerCase())
    );

    if (key) {
        // Return icon with custom size
        const IconComponent = {
            'Coffee Based': Coffee,
            'Non-Coffee': CupSoda,
            'Snack & Pastry': Croissant,
            'Main Course': UtensilsCrossed,
            'Dessert': Cake,
        }[key];

        if (IconComponent) return <IconComponent size={size} />;
    }

    return <ChefHat size={size} />;
}
