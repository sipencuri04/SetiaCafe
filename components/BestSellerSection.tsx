
import { Product } from '@/types';
import { ProductCard } from './ProductCard';
import { BadgeCheck } from 'lucide-react';
import Image from 'next/image';

interface BestSellerSectionProps {
    products: Product[];
}

export function BestSellerSection({ products }: BestSellerSectionProps) {
    const bestSellers = products.filter(p => p.is_best_seller);

    if (bestSellers.length === 0) return null;

    return (
        <div className="mb-6">
            <h2 className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-emerald-400 bg-clip-text text-transparent px-4 mb-3 flex items-center gap-2">
                <BadgeCheck className="text-emerald-500" size={24} />
                Best Sellers
            </h2>
            <div className="flex overflow-x-auto hide-scrollbar gap-4 px-4 pb-4 snap-x">
                {bestSellers.map(product => (
                    <div key={product.id} className="min-w-[160px] snap-center bg-white rounded-2xl shadow-sm border border-emerald-50 overflow-hidden shrink-0 pb-2">
                        <div className="relative h-[120px] w-full bg-gray-100">
                            {product.image_url && <Image src={product.image_url} alt={product.name} fill className="object-cover" sizes="160px" />}
                        </div>
                        <div className="p-3">
                            <h3 className="font-semibold text-sm truncate">{product.name}</h3>
                            <div className="text-emerald-600 font-bold text-sm mt-1">
                                {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(product.price)}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
