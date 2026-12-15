
import { createClient } from '@/utils/supabase/server';
import DashboardClient from '@/components/DashboardClient';
import { redirect } from 'next/navigation';

export default async function DashboardPage() {
    const supabase = await createClient();

    // Verify auth again (optional as middleware handles it, but good for security)
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        redirect('/admin/login');
    }

    const { data: categories } = await supabase.from('categories').select('*').order('created_at', { ascending: true });
    const { data: products } = await supabase.from('products').select('*').order('created_at', { ascending: false });

    return (
        <DashboardClient
            initialCategories={categories || []}
            initialProducts={products || []}
        />
    );
}
