'use client';

import { getCategoryIcon } from './CategoryIcon';

interface SectionHeaderProps {
    name: string;
}

export function SectionHeader({ name }: SectionHeaderProps) {
    return (
        <h2 className="text-lg font-bold text-emerald-900 mb-3 flex items-center gap-2">
            <span className="text-emerald-600">{getCategoryIcon(name, 20)}</span>
            {name}
        </h2>
    );
}
