'use client';


import { Product } from '@/types';
import { BadgeCheck, X } from 'lucide-react';
import { useState } from 'react';

interface ProductCardProps {
    product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
    const [showDetail, setShowDetail] = useState(false);

    return (
        <>
            {/* Card - hanya nama & harga */}
            <div
                onClick={() => setShowDetail(true)}
                className="bg-white rounded-2xl p-3 shadow-sm border border-gray-100/50 cursor-pointer active:scale-[0.97] transition-transform duration-150 relative overflow-hidden h-full flex flex-col"
            >
                {product.is_best_seller && (
                    <div className="absolute top-2 left-2 z-10">
                        <span className="bg-gradient-to-r from-amber-400 to-orange-400 text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow-sm flex items-center gap-0.5">
                            <BadgeCheck size={10} /> Best
                        </span>
                    </div>
                )}

                {/* Discount Badge */}
                {product.original_price && product.original_price > product.price && (
                    <div className="absolute top-2 right-2 z-10">
                        <span className="bg-red-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-md shadow-sm">
                            {Math.round(((product.original_price - product.price) / product.original_price) * 100)}% OFF
                        </span>
                    </div>
                )}

                <div className="w-full aspect-square rounded-xl bg-gray-100 mb-2.5 overflow-hidden shrink-0">
                    {product.image_url ? (
                        <img
                            src={product.image_url}
                            alt={product.name}
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-4xl text-gray-300">
                            🍽️
                        </div>
                    )}
                </div>

                <div className="flex flex-col flex-1">
                    <h3 className="font-semibold text-gray-800 text-sm truncate">{product.name}</h3>
                    <div className="mt-auto pt-1">
                        {product.original_price && product.original_price > product.price && (
                            <p className="text-[10px] text-gray-400 line-through">
                                {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(product.original_price)}
                            </p>
                        )}
                        <p className="text-emerald-600 font-bold text-sm">
                            {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(product.price)}
                        </p>
                    </div>
                </div>
            </div>

            {/* Detail Modal */}
            {showDetail && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-end justify-center" onClick={() => setShowDetail(false)}>
                    <div
                        className="bg-white rounded-t-3xl w-full max-w-[480px] p-5 animate-slide-up"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Close button */}
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-lg font-bold text-gray-800">{product.name}</h2>
                            <button
                                onClick={() => setShowDetail(false)}
                                className="p-1.5 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
                            >
                                <X size={18} className="text-gray-500" />
                            </button>
                        </div>

                        {/* Image */}
                        <div className="w-full aspect-video rounded-2xl bg-gray-100 overflow-hidden mb-4">
                            {product.image_url ? (
                                <img
                                    src={product.image_url}
                                    alt={product.name}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-6xl text-gray-300">
                                    🍽️
                                </div>
                            )}
                        </div>

                        {/* Info */}
                        {/* Info */}
                        <div className="flex items-end justify-between mb-3">
                            <div className="flex flex-col">
                                {product.original_price && product.original_price > product.price && (
                                    <div className="flex items-center gap-2 mb-0.5">
                                        <span className="text-sm text-gray-400 line-through">
                                            {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(product.original_price)}
                                        </span>
                                        <span className="bg-red-100 text-red-600 text-[10px] font-bold px-1.5 py-0.5 rounded">
                                            -{Math.round(((product.original_price - product.price) / product.original_price) * 100)}%
                                        </span>
                                    </div>
                                )}
                                <span className="text-emerald-600 font-extrabold text-2xl">
                                    {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(product.price)}
                                </span>
                            </div>

                            <div className="flex items-center gap-2 mb-1">
                                {product.is_best_seller && (
                                    <span className="bg-gradient-to-r from-amber-400 to-orange-400 text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1 shadow-sm shadow-orange-200">
                                        <BadgeCheck size={12} /> Best
                                    </span>
                                )}
                                {product.prep_time && (
                                    <span className="text-xs text-gray-500 bg-gray-100 px-3 py-1 rounded-full border border-gray-200 font-medium">
                                        ⏱ {product.prep_time}
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Description */}
                        {product.description && (
                            <div className="bg-gray-50 rounded-xl p-4 mb-4">
                                <p className="text-sm text-gray-600 leading-relaxed">{product.description}</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}
