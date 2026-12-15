import { createClient } from '@/utils/supabase/server';
import MenuContent from '@/components/MenuContent';
import { BadgeCheck } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function MenuPage() {
    let safeCategories: any[] = [];
    let safeProducts: any[] = [];

    try {
        const supabase = await createClient();
        const { data: categories } = await supabase.from('categories').select('*').order('created_at', { ascending: true });
        const { data: products } = await supabase.from('products').select('*').order('created_at', { ascending: false });
        safeCategories = categories || [];
        safeProducts = products || [];
    } catch (error) {
        console.error('Error fetching menu data:', error);
    }

    const bestSellers = safeProducts.filter((p: any) => p.is_best_seller);

    return (
        <main className="min-h-screen bg-emerald-50 pb-8 relative font-sans max-w-[480px] mx-auto shadow-2xl overflow-hidden">
            {/* Header with brand color */}
            <div className="bg-gradient-to-br from-emerald-700 via-emerald-600 to-emerald-500 px-6 pt-8 pb-8 rounded-b-[2rem] shadow-lg relative mb-2">
                <div className="flex justify-between items-center">
                    <div className="flex flex-col">
                        <span className="text-emerald-200 font-bold text-[10px] tracking-[0.2em] uppercase mb-1">Welcome to</span>
                        <h1 className="text-3xl font-serif font-black text-white tracking-tight leading-none">
                            Setia<span className="text-emerald-200">Cafe</span>
                        </h1>
                    </div>
                    <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white shadow-lg border border-white/30">
                        <span className="text-xl">☕</span>
                    </div>
                </div>
                <p className="text-emerald-200/80 mt-3 text-sm">Discover our delicious menu</p>
            </div>

            {/* Best Sellers - horizontal scroll */}
            {bestSellers.length > 0 && (
                <section className="px-4 mt-4 mb-2">
                    <h2 className="text-base font-bold text-emerald-900 mb-3 flex items-center gap-2">
                        <BadgeCheck size={16} className="text-amber-500" /> Best Sellers
                    </h2>
                    <div className="flex gap-3 overflow-x-auto pb-2 hide-scrollbar snap-x">
                        {bestSellers.map((p: any) => (
                            <div key={p.id} className="min-w-[140px] max-w-[140px] bg-white rounded-2xl p-2.5 shadow-sm border border-emerald-100/50 snap-start flex-shrink-0 relative overflow-hidden">
                                <div className="absolute top-1.5 left-1.5 z-10">
                                    <span className="bg-gradient-to-r from-amber-400 to-orange-400 text-white text-[8px] font-bold px-1.5 py-0.5 rounded-full shadow-sm flex items-center gap-0.5">
                                        <BadgeCheck size={8} /> BEST
                                    </span>
                                </div>
                                <div className="w-full aspect-square rounded-xl bg-gray-100 mb-2 overflow-hidden">
                                    {p.image_url ? (
                                        <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-3xl text-gray-300">🍽️</div>
                                    )}
                                </div>
                                <h3 className="font-semibold text-gray-800 text-xs truncate">{p.name}</h3>
                                <p className="text-emerald-700 font-extrabold text-xs mt-1">
                                    {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(p.price)}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Category tabs + Swipeable products */}
            {safeCategories.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 px-8 text-center">
                    <div className="text-6xl mb-4">📋</div>
                    <h3 className="text-xl font-bold text-gray-700 mb-2">Menu Coming Soon</h3>
                    <p className="text-gray-400 text-sm">We are preparing something delicious for you!</p>
                </div>
            ) : (
                <MenuContent categories={safeCategories} initialProducts={safeProducts} />
            )}
        </main>
    );
}
