
'use client'

import { Category } from "@/types";
import { getCategoryIcon } from "./CategoryIcon";
import { useEffect, useState } from "react";
import clsx from 'clsx';

interface CategoryBarProps {
    categories: Category[];
}

export function CategoryBar({ categories }: CategoryBarProps) {
    const [activeId, setActiveId] = useState<string | null>(null);

    useEffect(() => {
        const handleScroll = () => {
            const sections = categories.map(cat => document.getElementById(`category-${cat.id}`));
            const scrollPosition = document.documentElement.scrollTop || document.body.scrollTop;

            let newActiveId = null;
            sections.forEach((section) => {
                if (section) {
                    const { offsetTop, offsetHeight } = section;
                    if (scrollPosition >= offsetTop - 150 && scrollPosition < offsetTop + offsetHeight - 150) {
                        newActiveId = section.getAttribute('id')?.replace('category-', '');
                    }
                }
            });
            if (newActiveId) setActiveId(newActiveId);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, [categories]);

    const scrollTo = (id: string) => {
        const element = document.getElementById(`category-${id}`);
        if (element) {
            window.scrollTo({
                top: element.offsetTop - 100,
                behavior: 'smooth'
            });
            setActiveId(id);
        }
    };

    return (
        <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar snap-x py-1 pl-1">
            {categories.map((cat) => (
                <button
                    key={cat.id}
                    onClick={() => scrollTo(cat.id)}
                    className={clsx(
                        "flex flex-col items-center justify-center min-w-[72px] h-[72px] rounded-2xl p-2 snap-start transition-all duration-300",
                        activeId === cat.id
                            ? "bg-emerald-600 text-white scale-105 shadow-md shadow-emerald-200/50"
                            : "bg-white text-emerald-700 border border-emerald-100 hover:bg-emerald-50"
                    )}
                >
                    <div className="mb-1.5">
                        {getCategoryIcon(cat.name, 20)}
                    </div>
                    <span className="text-[9px] whitespace-nowrap font-semibold max-w-[62px] truncate">{cat.name}</span>
                </button>
            ))}
        </div>
    );
}
