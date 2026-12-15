-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Table: categories
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    icon TEXT, -- URL or icon name
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: products
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_id UUID REFERENCES categories(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    price INTEGER NOT NULL, -- Storing in cents/smallest unit is usually best, but user said price (integer). Assuming direct value.
    description TEXT,
    image_url TEXT,
    is_best_seller BOOLEAN DEFAULT FALSE,
    prep_time TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS Policies (Row Level Security)
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Public read access
CREATE POLICY "Public categories are viewable by everyone" ON categories
    FOR SELECT USING (true);

CREATE POLICY "Public products are viewable by everyone" ON products
    FOR SELECT USING (true);

-- Admin write access (Assuming authenticated users are admins for simplicity, or specific checking)
-- For this MVP, we will allow any authenticated user to be admin, or check email.
-- Let's stick to "authenticated" for now as the requirement says "Admin login using Supabase Auth".
CREATE POLICY "Admins can insert categories" ON categories
    FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Admins can update categories" ON categories
    FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Admins can delete categories" ON categories
    FOR DELETE USING (auth.role() = 'authenticated');

CREATE POLICY "Admins can insert products" ON products
    FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Admins can update products" ON products
    FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Admins can delete products" ON products
    FOR DELETE USING (auth.role() = 'authenticated');

-- Function to handle new user creation (optional, if we want to auto-assign admin role)
