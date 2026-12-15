
'use client'

import { createClient } from '@/utils/supabase/client';
import { Category, Product } from '@/types';
import { useState, useRef } from 'react';
import { Upload } from 'lucide-react';
import { useToast } from '@/components/ui/Toast';

interface ProductFormProps {
    product?: Product;
    categories: Category[];
    onClose: () => void;
    onSuccess: () => void;
}

export default function ProductForm({ product, categories, onClose, onSuccess }: ProductFormProps) {
    const { showToast } = useToast();
    const [name, setName] = useState(product?.name || '');
    const [price, setPrice] = useState(product?.price || '');
    const [originalPrice, setOriginalPrice] = useState(product?.original_price || '');
    const [description, setDescription] = useState(product?.description || '');
    const [imageUrl, setImageUrl] = useState(product?.image_url || '');
    const [categoryId, setCategoryId] = useState(product?.category_id || (categories[0]?.id || ''));
    const [isBestSeller, setIsBestSeller] = useState(product?.is_best_seller || false);
    const [prepTime, setPrepTime] = useState(product?.prep_time || '');
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const supabase = createClient();

    // Compress image using Canvas API
    const compressImage = (file: File, maxSizeKB: number = 500): Promise<File> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (event) => {
                const img = new window.Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    let { width, height } = img;

                    // Resize if image is very large (max 800px)
                    const MAX_DIMENSION = 800;
                    if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
                        if (width > height) {
                            height = (height / width) * MAX_DIMENSION;
                            width = MAX_DIMENSION;
                        } else {
                            width = (width / height) * MAX_DIMENSION;
                            height = MAX_DIMENSION;
                        }
                    }

                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    if (!ctx) { reject(new Error('Canvas not supported')); return; }
                    ctx.drawImage(img, 0, 0, width, height);

                    // Try compressing with decreasing quality
                    let quality = 0.85;
                    const tryCompress = () => {
                        canvas.toBlob((blob) => {
                            if (!blob) { reject(new Error('Compression failed')); return; }
                            if (blob.size <= maxSizeKB * 1024 || quality <= 0.2) {
                                const compressedFile = new File([blob], `image.webp`, { type: 'image/webp' });
                                resolve(compressedFile);
                            } else {
                                quality -= 0.1;
                                tryCompress();
                            }
                        }, 'image/webp', quality);
                    };
                    tryCompress();
                };
                img.onerror = () => reject(new Error('Failed to load image'));
                img.src = event.target?.result as string;
            };
            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsDataURL(file);
        });
    };

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        try {
            // Auto compress & convert to WebP
            showToast('Mengkompresi gambar...', 'success');
            const compressedFile = await compressImage(file);

            const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.webp`;

            const { error: uploadError } = await supabase.storage
                .from('products')
                .upload(fileName, compressedFile, {
                    contentType: 'image/webp',
                });

            if (uploadError) {
                throw uploadError;
            }

            const { data } = supabase.storage.from('products').getPublicUrl(fileName);
            setImageUrl(data.publicUrl);
            showToast('Gambar berhasil diupload!', 'success');
        } catch (error) {
            console.error('Error uploading image:', error);
            showToast('Buat bucket "products" di Supabase Storage terlebih dahulu', 'error');
        } finally {
            setUploading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const productData = {
            name,
            price: Number(price),
            original_price: originalPrice ? Number(originalPrice) : null,
            description,
            image_url: imageUrl,
            category_id: categoryId,
            is_best_seller: isBestSeller,
            prep_time: prepTime
        };

        try {
            if (product?.id) {
                // Update
                const { error } = await supabase
                    .from('products')
                    .update(productData)
                    .eq('id', product.id);
                if (error) throw error;
            } else {
                // Create
                const { error } = await supabase
                    .from('products')
                    .insert(productData);
                if (error) throw error;
            }
            onSuccess();
        } catch (error) {
            console.error('Error saving product:', error);
            showToast('Failed to save product', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-2xl relative my-8 animate-in zoom-in-95 duration-200">
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">✕</button>
                <h2 className="text-xl font-bold mb-4">{product ? 'Edit Product' : 'New Product'}</h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Name</label>
                            <input
                                type="text"
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-emerald-500 outline-none text-gray-900"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Price</label>
                            <input
                                type="number"
                                required
                                value={price}
                                onChange={(e) => setPrice(e.target.value)}
                                className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-emerald-500 outline-none text-gray-900"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Original Price (opsional)</label>
                        <input
                            type="number"
                            value={originalPrice}
                            onChange={(e) => setOriginalPrice(e.target.value)}
                            placeholder="Isi jika sedang diskon (harga coret)"
                            className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-emerald-500 outline-none text-gray-900 border-dashed border-gray-300"
                        />
                        <p className="text-[10px] text-gray-400 mt-1">Jika diisi lebih besar dari Price, harga ini akan dicoret.</p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Description</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-emerald-500 outline-none h-20 resize-none text-gray-900"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Image</label>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={imageUrl}
                                onChange={(e) => setImageUrl(e.target.value)}
                                className="flex-1 border rounded-lg p-2 focus:ring-2 focus:ring-emerald-500 outline-none text-sm text-gray-900"
                                placeholder="https://..."
                            />
                            <button
                                type="button"
                                disabled={uploading}
                                onClick={() => fileInputRef.current?.click()}
                                className="bg-gray-100 hover:bg-gray-200 text-gray-600 px-3 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50 text-sm font-medium"
                            >
                                <Upload size={16} />
                                {uploading ? '...' : 'Upload'}
                            </button>
                            <input
                                type="file"
                                ref={fileInputRef}
                                className="hidden"
                                accept="image/*,.heic,.heif"
                                onChange={handleUpload}
                            />
                        </div>
                        {imageUrl && (
                            <div className="mt-2 h-32 w-full relative rounded-lg overflow-hidden border border-gray-100 bg-gray-50 group">
                                <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
                                <button
                                    type="button"
                                    onClick={() => setImageUrl('')}
                                    className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                                >
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Category</label>
                            <select
                                value={categoryId}
                                onChange={(e) => setCategoryId(e.target.value)}
                                className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-emerald-500 outline-none bg-white text-gray-900"
                            >
                                <option value="" disabled>Select Category</option>
                                {categories.map(c => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Prep Time</label>
                            <input
                                type="text"
                                value={prepTime}
                                onChange={(e) => setPrepTime(e.target.value)}
                                className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-emerald-500 outline-none text-gray-900"
                                placeholder="e.g. 10 mins"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-2 mt-2 bg-gray-50 p-2 rounded-lg border border-gray-100">
                        <input
                            type="checkbox"
                            id="bestSeller"
                            checked={isBestSeller}
                            onChange={(e) => setIsBestSeller(e.target.checked)}
                            className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500 border-gray-300"
                        />
                        <label htmlFor="bestSeller" className="text-sm font-medium text-gray-700 select-none cursor-pointer">Mark as Best Seller</label>
                    </div>

                    <div className="flex justify-end gap-2 mt-6 pt-2 border-t border-gray-100">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">Cancel</button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 transition-colors shadow-sm shadow-emerald-200"
                        >
                            {loading ? 'Saving...' : 'Save Product'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
