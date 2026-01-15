// Mock data for categories and products
// This data will be used until Supabase integration is complete

export const mockCategories = [
  {
    id: '1',
    name: 'Robes',
    description: 'Collection élégante de robes pour toutes occasions',
    created_at: new Date().toISOString()
  },
  {
    id: '2',
    name: 'Accessoires',
    description: 'Accessoires raffinés pour compléter votre style',
    created_at: new Date().toISOString()
  },
  {
    id: '3',
    name: 'Chaussures',
    description: 'Chaussures confortables et stylées',
    created_at: new Date().toISOString()
  },
  {
    id: '4',
    name: 'Sacs',
    description: 'Collection de sacs élégants et pratiques',
    created_at: new Date().toISOString()
  }
];

export const mockProducts = [
  {
    id: '1',
    name: 'Robe Élégante Beige',
    description: 'Robe sophistiquée parfaite pour les occasions spéciales',
    price: 89.99,
    category_id: '1',
    image_url: 'https://images.unsplash.com/photo-1665818450101-7b3aa3a92cab',
    stock: 15,
    created_at: new Date().toISOString()
  },
  {
    id: '2',
    name: 'Robe d\'Été Fleurie',
    description: 'Robe légère et confortable pour l\'été',
    price: 65.99,
    category_id: '1',
    image_url: 'https://images.unsplash.com/photo-1683821291961-e79e6d10a2cc',
    stock: 20,
    created_at: new Date().toISOString()
  },
  {
    id: '3',
    name: 'Robe de Soirée Noire',
    description: 'Élégance intemporelle pour vos soirées',
    price: 129.99,
    category_id: '1',
    image_url: 'https://images.unsplash.com/photo-1695048401341-92c5cacb0e93',
    stock: 10,
    created_at: new Date().toISOString()
  },
  {
    id: '4',
    name: 'Collier Doré',
    description: 'Bijou raffiné pour sublimer votre tenue',
    price: 45.99,
    category_id: '2',
    image_url: 'https://images.unsplash.com/photo-1665818450101-7b3aa3a92cab',
    stock: 25,
    created_at: new Date().toISOString()
  },
  {
    id: '5',
    name: 'Écharpe en Soie',
    description: 'Écharpe douce et élégante',
    price: 35.99,
    category_id: '2',
    image_url: 'https://images.unsplash.com/photo-1683821291961-e79e6d10a2cc',
    stock: 30,
    created_at: new Date().toISOString()
  },
  {
    id: '6',
    name: 'Escarpins Classiques',
    description: 'Chaussures élégantes pour toutes occasions',
    price: 79.99,
    category_id: '3',
    image_url: 'https://images.unsplash.com/photo-1695048401341-92c5cacb0e93',
    stock: 18,
    created_at: new Date().toISOString()
  },
  {
    id: '7',
    name: 'Sac à Main Beige',
    description: 'Sac spacieux et élégant',
    price: 95.99,
    category_id: '4',
    image_url: 'https://images.unsplash.com/photo-1665818450101-7b3aa3a92cab',
    stock: 12,
    created_at: new Date().toISOString()
  },
  {
    id: '8',
    name: 'Sandales d\'Été',
    description: 'Sandales confortables pour l\'été',
    price: 55.99,
    category_id: '3',
    image_url: 'https://images.unsplash.com/photo-1683821291961-e79e6d10a2cc',
    stock: 22,
    created_at: new Date().toISOString()
  }
];

export const mockOrders = [
  {
    id: 'ORD-001',
    customer_name: 'Sophie Martin',
    customer_email: 'sophie.m@example.com',
    total: 155.98,
    status: 'completed',
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    items: [
      { product_name: 'Robe Élégante Beige', quantity: 1, price: 89.99 },
      { product_name: 'Robe d\'Été Fleurie', quantity: 1, price: 65.99 }
    ]
  },
  {
    id: 'ORD-002',
    customer_name: 'Marie Dubois',
    customer_email: 'marie.d@example.com',
    total: 45.99,
    status: 'pending',
    created_at: new Date(Date.now() - 86400000).toISOString(),
    items: [
      { product_name: 'Collier Doré', quantity: 1, price: 45.99 }
    ]
  },
  {
    id: 'ORD-003',
    customer_name: 'Claire Dupont',
    customer_email: 'claire.d@example.com',
    total: 129.99,
    status: 'completed',
    created_at: new Date().toISOString(),
    items: [
      { product_name: 'Robe de Soirée Noire', quantity: 1, price: 129.99 }
    ]
  }
];

// Initialize localStorage with mock data if empty
export const initializeMockData = () => {
  if (!localStorage.getItem('categories')) {
    localStorage.setItem('categories', JSON.stringify(mockCategories));
  }
  if (!localStorage.getItem('products')) {
    localStorage.setItem('products', JSON.stringify(mockProducts));
  }
  if (!localStorage.getItem('orders')) {
    localStorage.setItem('orders', JSON.stringify(mockOrders));
  }
};

// --- Helper Functions ---

const getFromStorage = (key, defaultData) => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : defaultData;
};

const saveToStorage = (key, data) => {
  localStorage.setItem(key, JSON.stringify(data));
};

// Categories
export const getCategories = () => getFromStorage('categories', mockCategories);
export const saveCategory = (category) => {
  const categories = getCategories();
  if (category.id) {
    // Update
    const index = categories.findIndex(c => c.id === category.id);
    if (index !== -1) categories[index] = { ...category, updated_at: new Date().toISOString() };
  } else {
    // Create
    category.id = Math.random().toString(36).substr(2, 9);
    category.created_at = new Date().toISOString();
    categories.push(category);
  }
  saveToStorage('categories', categories);
  return category;
};
export const deleteCategory = (id) => {
  const categories = getCategories().filter(c => c.id !== id);
  saveToStorage('categories', categories);
};

// Products
export const getProducts = () => getFromStorage('products', mockProducts);
export const getProductById = (id) => getProducts().find(p => p.id === id);
export const saveProduct = (product) => {
  const products = getProducts();
  if (product.id) {
    // Update
    const index = products.findIndex(p => p.id === product.id);
    if (index !== -1) products[index] = { ...product, updated_at: new Date().toISOString() };
  } else {
    // Create
    product.id = Math.random().toString(36).substr(2, 9);
    product.created_at = new Date().toISOString();
    products.push(product);
  }
  saveToStorage('products', products);
  return product;
};
export const deleteProduct = (id) => {
  const products = getProducts().filter(p => p.id !== id);
  saveToStorage('products', products);
};

// Orders
export const getOrders = () => getFromStorage('orders', mockOrders);
export const updateOrder = (orderId, updates) => {
  const orders = getOrders();
  const index = orders.findIndex(o => o.id === orderId);
  if (index !== -1) {
    orders[index] = { ...orders[index], ...updates };
    saveToStorage('orders', orders);
    return orders[index];
  }
  return null;
};