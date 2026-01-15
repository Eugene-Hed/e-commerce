-- Insert test categories
INSERT INTO categories (name, description) VALUES
('Robes', 'Collection élégante de robes pour toutes occasions'),
('Accessoires', 'Accessoires raffinés pour compléter votre style'),
('Chaussures', 'Chaussures confortables et stylées'),
('Sacs', 'Collection de sacs élégants et pratiques')
ON CONFLICT (name) DO NOTHING;

-- Insert test products
INSERT INTO products (name, description, price, category_id, image_url, stock) VALUES
('Robe Élégante Beige', 'Robe sophistiquée parfaite pour les occasions spéciales', 89.99, 1, 'https://images.unsplash.com/photo-1665818450101-7b3aa3a92cab', 15),
('Robe d''Été Fleurie', 'Robe légère et confortable pour l''été', 65.99, 1, 'https://images.unsplash.com/photo-1683821291961-e79e6d10a2cc', 20),
('Robe de Soirée Noire', 'Élégance intemporelle pour vos soirées', 129.99, 1, 'https://images.unsplash.com/photo-1695048401341-92c5cacb0e93', 10),
('Collier Doré', 'Bijou raffiné pour sublimer votre tenue', 45.99, 2, 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908', 25),
('Écharpe en Soie', 'Écharpe douce et élégante', 35.99, 2, 'https://images.unsplash.com/photo-1590080876-7f59ddf0a5a3', 30),
('Escarpins Noirs', 'Chaussures élégantes et confortables', 79.99, 3, 'https://images.unsplash.com/photo-1543163521-9145f3dd55bf', 12),
('Sandales d''Été', 'Sandales légères pour l''été', 49.99, 3, 'https://images.unsplash.com/photo-1562183241-b87bc9e793b9', 18),
('Sac à Main Marron', 'Sac élégant en cuir véritable', 119.99, 4, 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa', 8),
('Petit Sac à Bandoulière', 'Sac pratique et stylé', 59.99, 4, 'https://images.unsplash.com/photo-1546460529-bb4caa6b0872', 16);

-- Insert admin user (password will be updated with proper hashing)
INSERT INTO users (email, password_hash, name, role) VALUES
('admin@shop.com', '$2b$10$dummy_hash', 'Admin User', 'admin')
ON CONFLICT (email) DO NOTHING;
