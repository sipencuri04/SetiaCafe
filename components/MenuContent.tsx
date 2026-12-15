'use client';

import { createClient } from '@/utils/supabase/client';
import { useState, useRef, useEffect } from 'react';
import { getCategoryIcon } from './CategoryIcon';
import { ProductCard } from './ProductCard';
import { Category, Product } from '@/types';
import clsx from 'clsx';

interface MenuContentProps {
    categories: Category[];
    initialProducts: Product[];
}

export default function MenuContent({ categories, initialProducts }: MenuContentProps) {
    const [products, setProducts] = useState<Product[]>(initialProducts);
    const [activeIndex, setActiveIndex] = useState(0);
    const containerRef = useRef<HTMLDivElement>(null);
    const tabsRef = useRef<HTMLDivElement>(null);
    const touchStartX = useRef(0);
    const touchEndX = useRef(0);

    const supabase = createClient();

    // Realtime Subscription
    useEffect(() => {
        const channel = supabase
            .channel('realtime-products')
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'products' },
                (payload) => {
                    if (payload.eventType === 'INSERT') {
                        setProducts((prev) => [payload.new as Product, ...prev]);
                    } else if (payload.eventType === 'UPDATE') {
                        setProducts((prev) => prev.map((p) => (p.id === payload.new.id ? (payload.new as Product) : p)));
                    } else if (payload.eventType === 'DELETE') {
                        setProducts((prev) => prev.filter((p) => p.id !== payload.old.id));
                    }
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [supabase]);

    const activeCategory = categories[activeIndex];
    const activeProducts = activeCategory
        ? products.filter(p => p.category_id === activeCategory.id)
        : [];

    // Scroll active tab into view
    useEffect(() => {
        if (tabsRef.current) {
            const activeTab = tabsRef.current.children[activeIndex] as HTMLElement;
            if (activeTab) {
                activeTab.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
            }
        }
    }, [activeIndex]);

    const handleTouchStart = (e: React.TouchEvent) => {
        touchStartX.current = e.changedTouches[0].clientX;
    };

    const handleTouchEnd = (e: React.TouchEvent) => {
        touchEndX.current = e.changedTouches[0].clientX;
        const diff = touchStartX.current - touchEndX.current;
        const threshold = 50;

        if (diff > threshold && activeIndex < categories.length - 1) {
            // Swipe left → next category
            setActiveIndex(prev => prev + 1);
        } else if (diff < -threshold && activeIndex > 0) {
            // Swipe right → prev category
            setActiveIndex(prev => prev - 1);
        }
    };

    return (
        <div className="flex flex-col flex-1">
            {/* Category Tabs */}
            <div className="sticky top-0 z-20 bg-emerald-50/95 backdrop-blur-sm pt-3 pb-2 px-4">
                <div ref={tabsRef} className="flex items-center gap-2 overflow-x-auto hide-scrollbar py-1">
                    {categories.map((cat, index) => (
                        <button
                            key={cat.id}
                            onClick={() => setActiveIndex(index)}
                            className={clsx(
                                "flex flex-col items-center justify-center min-w-[72px] h-[72px] rounded-2xl p-2 transition-all duration-300 shrink-0",
                                activeIndex === index
                                    ? "bg-emerald-600 text-white scale-105 shadow-md shadow-emerald-300/40"
                                    : "bg-white text-emerald-700 border border-emerald-100 hover:bg-emerald-50"
                            )}
                        >
                            <div className="mb-1.5">
                                {getCategoryIcon(cat.name, 20)}
                            </div>
                            <span className="text-[9px] whitespace-nowrap font-semibold max-w-[62px] truncate">
                                {cat.name}
                            </span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Category Title */}
            {activeCategory && (
                <div className="px-5 pt-4 pb-2 flex items-center gap-2">
                    <span className="text-emerald-600">{getCategoryIcon(activeCategory.name, 22)}</span>
                    <h2 className="text-xl font-bold text-emerald-900">{activeCategory.name}</h2>
                    <span className="text-xs text-gray-400 ml-auto">{activeProducts.length} items</span>
                </div>
            )}

            {/* Swipeable Product Area */}
            <div
                ref={containerRef}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                className="flex-1 px-4 pb-8 min-h-[300px]"
            >
                {activeProducts.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                        <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mb-4">
                            <span className="text-emerald-600">{getCategoryIcon(activeCategory?.name || '', 28)}</span>
                        </div>
                        <h3 className="text-lg font-bold text-gray-700 mb-1">Belum ada menu</h3>
                        <p className="text-gray-400 text-sm">Menu akan segera hadir!</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 gap-3 animate-fade-in" key={activeCategory?.id}>
                        {activeProducts.map(product => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                )}

                {/* Swipe indicator dots */}
                <div className="flex justify-center gap-1.5 mt-6">
                    {categories.map((_, index) => (
                        <div
                            key={index}
                            className={clsx(
                                "rounded-full transition-all duration-300",
                                activeIndex === index
                                    ? "w-6 h-2 bg-emerald-600"
                                    : "w-2 h-2 bg-emerald-200"
                            )}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}
