
'use client'

import { Category, Product } from '@/types';
import { useState } from 'react';
import { Plus, Edit2, Trash2, LayoutGrid, Package, LogOut, Search } from 'lucide-react';
import { createClient } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';
import CategoryForm from './admin/CategoryForm';
import ProductForm from './admin/ProductForm';
import { ToastProvider, useToast } from '@/components/ui/Toast';

interface DashboardClientProps {
    initialCategories: Category[];
    initialProducts: Product[];
}

export default function DashboardClient(props: DashboardClientProps) {
    return (
        <ToastProvider>
            <DashboardContent {...props} />
        </ToastProvider>
    );
}

function DashboardContent({ initialCategories, initialProducts }: DashboardClientProps) {
    const { showToast } = useToast();
    const [activeTab, setActiveTab] = useState<'categories' | 'products'>('categories');
    const [searchTerm, setSearchTerm] = useState('');

    const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
    const [isProductModalOpen, setIsProductModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Category | undefined>(undefined);
    const [editingProduct, setEditingProduct] = useState<Product | undefined>(undefined);

    const router = useRouter();
    const supabase = createClient();

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        router.push('/admin/login');
    };

    const deleteCategory = async (id: string) => {
        if (!confirm('Are you sure? This will delete all associated products.')) return;
        const { error } = await supabase.from('categories').delete().eq('id', id);
        if (error) {
            showToast('Failed to delete category', 'error');
        } else {
            showToast('Category deleted', 'success');
            router.refresh();
        }
    };

    const deleteProduct = async (id: string) => {
        if (!confirm('Are you sure you want to delete this product?')) return;
        const { error } = await supabase.from('products').delete().eq('id', id);
        if (error) {
            showToast('Failed to delete product', 'error');
        } else {
            showToast('Product deleted', 'success');
            router.refresh();
        }
    };

    const filteredProducts = initialProducts.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (initialCategories.find(c => c.id === p.category_id)?.name || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans mb-20 md:mb-0">
            {/* Top Bar */}
            <div className="bg-white border-b border-gray-200 px-4 py-3 flex justify-between items-center sticky top-0 z-30 shadow-sm">
                <h1 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                    <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-600">
                        <LayoutGrid size={18} />
                    </div>
                    <span>Admin</span>
                </h1>
                <div className="flex items-center gap-2">
                    <a
                        href="/"
                        target="_blank"
                        className="text-gray-500 hover:text-emerald-600 transition-colors bg-gray-50 p-2 rounded-lg hover:bg-emerald-50 hidden sm:flex items-center gap-2 text-sm font-medium"
                        title="View Live Menu"
                    >
                        <span className="hidden sm:inline">View Menu</span>
                        <LayoutGrid size={18} className="rotate-45" />
                    </a>
                    <button
                        onClick={handleSignOut}
                        className="text-gray-500 hover:text-red-500 transition-colors bg-gray-50 p-2 rounded-lg hover:bg-red-50"
                        title="Sign Out"
                    >
                        <LogOut size={18} />
                    </button>
                </div>
            </div>

            <div className="flex-1 max-w-5xl mx-auto w-full p-4">
                {/* Tabs */}
                <div className="flex bg-gray-100 p-1 rounded-xl mb-6 self-start inline-flex">
                    <button
                        onClick={() => setActiveTab('categories')}
                        className={`py-2 px-4 text-sm font-semibold rounded-lg transition-all ${activeTab === 'categories'
                            ? 'bg-white text-emerald-600 shadow-sm'
                            : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        Categories
                    </button>
                    <button
                        onClick={() => setActiveTab('products')}
                        className={`py-2 px-4 text-sm font-semibold rounded-lg transition-all ${activeTab === 'products'
                            ? 'bg-white text-emerald-600 shadow-sm'
                            : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        Products
                    </button>
                </div>

                {activeTab === 'categories' ? (
                    <div>
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-lg font-bold text-gray-700">Categories</h2>
                            <button
                                onClick={() => { setEditingCategory(undefined); setIsCategoryModalOpen(true); }}
                                className="bg-emerald-600 text-white px-3 py-2 rounded-lg hover:bg-emerald-700 flex items-center gap-1.5 text-sm shadow-md shadow-emerald-200 active:scale-95"
                            >
                                <Plus size={16} /> <span className="hidden sm:inline">New Category</span><span className="sm:hidden">Add</span>
                            </button>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {initialCategories.map(cat => (
                                <div key={cat.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center group hover:shadow-md transition-shadow">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center text-xl">
                                            <span className="text-lg">{cat.icon || '📁'}</span>
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-gray-800 line-clamp-1">{cat.name}</h3>
                                            <p className="text-[10px] text-gray-400 font-mono">ID: ...{cat.id.slice(-4)}</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-1">
                                        <button
                                            onClick={() => { setEditingCategory(cat); setIsCategoryModalOpen(true); }}
                                            className="p-2 hover:bg-emerald-50 text-gray-400 hover:text-emerald-500 rounded-lg"
                                        >
                                            <Edit2 size={16} />
                                        </button>
                                        <button
                                            onClick={() => deleteCategory(cat.id)}
                                            className="p-2 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-lg"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                            {initialCategories.length === 0 && (
                                <div className="col-span-full py-12 text-center text-gray-400 bg-white rounded-xl border border-dashed border-gray-200">
                                    No categories yet. Click "Add" to start.
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    <div>
                        <div className="flex justify-between items-center mb-4 gap-4 flex-wrap">
                            <h2 className="text-lg font-bold text-gray-700 shrink-0">Products</h2>
                            <div className="flex-1 min-w-[200px] relative max-w-md">
                                <input
                                    type="text"
                                    placeholder="Search products..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                                />
                                <div className="absolute left-3 top-2.5 text-gray-400">
                                    <Search size={16} />
                                </div>
                            </div>
                            <button
                                onClick={() => { setEditingProduct(undefined); setIsProductModalOpen(true); }}
                                className="bg-emerald-600 text-white px-3 py-2 rounded-lg hover:bg-emerald-700 flex items-center gap-1.5 text-sm shadow-md shadow-emerald-200 active:scale-95 shrink-0 ml-auto sm:ml-0"
                            >
                                <Plus size={16} /> <span className="hidden sm:inline">New Product</span><span className="sm:hidden">Add</span>
                            </button>
                        </div>

                        {/* Card View for Mobile, Table for Desktop */}
                        <div className="hidden md:block bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                            {/* ... Desktop Table ... */}
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 border-b border-gray-200 text-gray-500 uppercase text-xs">
                                    <tr>
                                        <th className="px-6 py-3 font-medium">Product</th>
                                        <th className="px-6 py-3 font-medium">Details</th>
                                        <th className="px-6 py-3 font-medium text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {filteredProducts.map(product => (
                                        <tr key={product.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-gray-100 rounded-lg shrink-0 overflow-hidden relative border border-gray-200">
                                                        {product.image_url ? (
                                                            <img src={product.image_url} alt="" className="w-full h-full object-cover" />
                                                        ) : (
                                                            <div className="flex items-center justify-center w-full h-full text-gray-300"><Package size={16} /></div>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <div className="font-semibold text-gray-900 line-clamp-1 flex items-center gap-2">
                                                            {product.name}
                                                            {product.is_best_seller && <span className="bg-orange-100 text-orange-600 text-[10px] px-1.5 py-0.5 rounded-full">Best</span>}
                                                        </div>
                                                        <div className="text-gray-500 text-xs mt-0.5">
                                                            {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(product.price)}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="bg-gray-100/80 px-2 py-1 rounded text-gray-600 text-xs font-medium">
                                                    {initialCategories.find(c => c.id === product.category_id)?.name || 'Unknown'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex justify-end gap-1">
                                                    <button onClick={() => { setEditingProduct(product); setIsProductModalOpen(true); }} className="p-1.5 hover:bg-emerald-50 text-gray-400 hover:text-emerald-500 rounded-lg"><Edit2 size={16} /></button>
                                                    <button onClick={() => deleteProduct(product.id)} className="p-1.5 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-lg"><Trash2 size={16} /></button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile Card View */}
                        <div className="md:hidden space-y-3">
                            {filteredProducts.map(product => (
                                <div key={product.id} className="bg-white p-3 rounded-xl shadow-sm border border-gray-100 flex gap-3 items-center">
                                    <div className="w-16 h-16 bg-gray-100 rounded-lg shrink-0 overflow-hidden relative border border-gray-200">
                                        {product.image_url ? (
                                            <img src={product.image_url} alt="" className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="flex items-center justify-center w-full h-full text-gray-300"><Package size={20} /></div>
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-start">
                                            <h3 className="font-semibold text-gray-900 text-sm truncate pr-2">{product.name}</h3>
                                            {product.is_best_seller && <span className="bg-orange-100 text-orange-600 text-[10px] px-1.5 py-0.5 rounded-full flex-shrink-0">Best</span>}
                                        </div>
                                        <p className="text-emerald-600 font-bold text-sm mt-0.5">
                                            {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(product.price)}
                                        </p>
                                        <p className="text-xs text-gray-400 mt-1 truncate">
                                            {initialCategories.find(c => c.id === product.category_id)?.name || 'Unknown'} · {product.prep_time || '- min'}
                                        </p>
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <button onClick={() => { setEditingProduct(product); setIsProductModalOpen(true); }} className="p-2 hover:bg-emerald-50 text-gray-400 hover:text-emerald-500 rounded-lg"><Edit2 size={16} /></button>
                                        <button onClick={() => deleteProduct(product.id)} className="p-2 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-lg"><Trash2 size={16} /></button>
                                    </div>
                                </div>
                            ))}
                            {filteredProducts.length === 0 && (
                                <div className="p-8 text-center text-gray-400 bg-white rounded-xl border border-dashed border-gray-200">
                                    No products found matching "{searchTerm}".
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {isCategoryModalOpen && (
                <CategoryForm
                    category={editingCategory}
                    onClose={() => setIsCategoryModalOpen(false)}
                    onSuccess={() => {
                        setIsCategoryModalOpen(false);
                        showToast('Category saved successfully', 'success');
                        router.refresh();
                    }}
                />
            )}

            {isProductModalOpen && (
                <ProductForm
                    product={editingProduct}
                    categories={initialCategories}
                    onClose={() => setIsProductModalOpen(false)}
                    onSuccess={() => {
                        setIsProductModalOpen(false);
                        showToast('Product saved successfully', 'success');
                        router.refresh();
                    }}
                />
            )}

        </div>
    );
}
