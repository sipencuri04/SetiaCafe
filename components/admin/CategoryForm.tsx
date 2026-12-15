
'use client'

import { createClient } from '@/utils/supabase/client';
import { Category } from '@/types';
import { useState } from 'react';
import { useToast } from '@/components/ui/Toast';

interface CategoryFormProps {
    category?: Category;
    onClose: () => void;
    onSuccess: () => void;
}

export default function CategoryForm({ category, onClose, onSuccess }: CategoryFormProps) {
    const { showToast } = useToast();
    const [name, setName] = useState(category?.name || '');
    const [icon, setIcon] = useState(category?.icon || '');
    const [loading, setLoading] = useState(false);
    const supabase = createClient();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (category) {
                // Update
                const { error } = await supabase
                    .from('categories')
                    .update({ name, icon })
                    .eq('id', category.id);
                if (error) throw error;
            } else {
                // Create
                const { error } = await supabase
                    .from('categories')
                    .insert({ name, icon });
                if (error) throw error;
            }
            onSuccess();
        } catch (error) {
            console.error('Error saving category:', error);
            showToast('Failed to save category', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">✕</button>
                <h2 className="text-xl font-bold mb-4">{category ? 'Edit Category' : 'New Category'}</h2>

                <form onSubmit={handleSubmit} className="space-y-4">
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
                        <label className="block text-sm font-medium mb-1">Icon (Text/Emoji)</label>
                        <input
                            type="text"
                            value={icon}
                            onChange={(e) => setIcon(e.target.value)}
                            className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-emerald-500 outline-none text-gray-900"
                            placeholder="e.g. ☕ or 'coffee'"
                        />
                    </div>
                    <div className="flex justify-end gap-2 mt-6">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50"
                        >
                            {loading ? 'Saving...' : 'Save'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
