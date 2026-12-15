export type Category = {
    id: string;
    name: string;
    icon: string;
    created_at: string;
};

export type Product = {
    id: string;
    category_id: string;
    name: string;
    price: number;
    description: string;
    image_url: string;
    is_best_seller: boolean;
    prep_time: string;
    original_price?: number; // Harga sebelum diskon (untuk dicoret)
    created_at: string;
    category?: Category; // For joining if needed
};
