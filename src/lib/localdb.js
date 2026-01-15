/**
 * Local Database Service
 * Fetches data from the Node.js backend API
 */

const API_URL = 'http://localhost:5000/api';

// Categories Service
export const categoriesService = {
  async getAll() {
    try {
      const response = await fetch(`${API_URL}/categories`);
      if (!response.ok) throw new Error('Failed to fetch categories');
      return await response.json();
    } catch (error) {
      console.error('Error fetching categories:', error);
      // Return mock data as fallback
      return [
        { id: 1, name: 'Robes', description: 'Collection élégante de robes pour toutes occasions' },
        { id: 2, name: 'Accessoires', description: 'Accessoires raffinés pour compléter votre style' },
        { id: 3, name: 'Chaussures', description: 'Chaussures confortables et stylées' },
        { id: 4, name: 'Sacs', description: 'Collection de sacs élégants et pratiques' }
      ];
    }
  },

  async getById(id) {
    try {
      const response = await fetch(`${API_URL}/categories/${id}`);
      if (!response.ok) throw new Error('Failed to fetch category');
      return await response.json();
    } catch (error) {
      console.error('Error fetching category:', error);
      return null;
    }
  },

  async create(category) {
    try {
      const response = await fetch(`${API_URL}/categories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(category)
      });
      if (!response.ok) throw new Error('Failed to create category');
      return await response.json();
    } catch (error) {
      console.error('Error creating category:', error);
      throw error;
    }
  },

  async update(id, category) {
    try {
      const response = await fetch(`${API_URL}/categories/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(category)
      });
      if (!response.ok) throw new Error('Failed to update category');
      return await response.json();
    } catch (error) {
      console.error('Error updating category:', error);
      throw error;
    }
  },

  async delete(id) {
    try {
      const response = await fetch(`${API_URL}/categories/${id}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete category');
      return await response.json();
    } catch (error) {
      console.error('Error deleting category:', error);
      throw error;
    }
  }
};

// Products Service
export const productsService = {
  async getAll() {
    try {
      const response = await fetch(`${API_URL}/products`);
      if (!response.ok) throw new Error('Failed to fetch products');
      return await response.json();
    } catch (error) {
      console.error('Error fetching products:', error);
      // Return mock data as fallback
      return [
        {
          id: 1,
          name: 'Robe Élégante Beige',
          description: 'Robe sophistiquée parfaite pour les occasions spéciales',
          price: 45000,
          category_id: 1,
          image_url: 'https://images.unsplash.com/photo-1665818450101-7b3aa3a92cab',
          stock: 15
        },
        {
          id: 2,
          name: 'Robe d\'Été Fleurie',
          description: 'Robe légère et confortable pour l\'été',
          price: 35000,
          category_id: 1,
          image_url: 'https://images.unsplash.com/photo-1683821291961-e79e6d10a2cc',
          stock: 20
        },
        {
          id: 3,
          name: 'Robe de Soirée Noire',
          description: 'Élégance intemporelle pour vos soirées',
          price: 65000,
          category_id: 1,
          image_url: 'https://images.unsplash.com/photo-1695048401341-92c5cacb0e93',
          stock: 10
        }
      ];
    }
  },

  async getById(id) {
    try {
      const response = await fetch(`${API_URL}/products/${id}`);
      if (!response.ok) throw new Error('Failed to fetch product');
      return await response.json();
    } catch (error) {
      console.error('Error fetching product:', error);
      return null;
    }
  },

  async getByCategoryId(categoryId) {
    try {
      const response = await fetch(`${API_URL}/products?category_id=${categoryId}`);
      if (!response.ok) throw new Error('Failed to fetch products by category');
      return await response.json();
    } catch (error) {
      console.error('Error fetching products by category:', error);
      return [];
    }
  },

  async create(product) {
    try {
      const response = await fetch(`${API_URL}/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product)
      });
      if (!response.ok) throw new Error('Failed to create product');
      return await response.json();
    } catch (error) {
      console.error('Error creating product:', error);
      throw error;
    }
  },

  async update(id, product) {
    try {
      const response = await fetch(`${API_URL}/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product)
      });
      if (!response.ok) throw new Error('Failed to update product');
      return await response.json();
    } catch (error) {
      console.error('Error updating product:', error);
      throw error;
    }
  },

  async delete(id) {
    try {
      const response = await fetch(`${API_URL}/products/${id}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete product');
      return await response.json();
    } catch (error) {
      console.error('Error deleting product:', error);
      throw error;
    }
  }
};

// Orders Service
export const ordersService = {
  async getAll() {
    try {
      const response = await fetch(`${API_URL}/orders`);
      if (!response.ok) throw new Error('Failed to fetch orders');
      return await response.json();
    } catch (error) {
      console.error('Error fetching orders:', error);
      return [];
    }
  },

  async getById(id) {
    try {
      const response = await fetch(`${API_URL}/orders/${id}`);
      if (!response.ok) throw new Error('Failed to fetch order');
      return await response.json();
    } catch (error) {
      console.error('Error fetching order:', error);
      return null;
    }
  },

  async create(order) {
    try {
      const response = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order)
      });
      if (!response.ok) throw new Error('Failed to create order');
      return await response.json();
    } catch (error) {
      console.error('Error creating order:', error);
      throw error;
    }
  },

  async update(id, order) {
    try {
      const response = await fetch(`${API_URL}/orders/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order)
      });
      if (!response.ok) throw new Error('Failed to update order');
      return await response.json();
    } catch (error) {
      console.error('Error updating order:', error);
      throw error;
    }
  },

  async delete(id) {
    try {
      const response = await fetch(`${API_URL}/orders/${id}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete order');
      return await response.json();
    } catch (error) {
      console.error('Error deleting order:', error);
      throw error;
    }
  }
};

// Site Configuration Service
export const configService = {
  async getConfig() {
    try {
      const response = await fetch(`${API_URL}/config`);
      if (!response.ok) throw new Error('Failed to fetch config');
      return await response.json();
    } catch (error) {
      console.error('Error fetching config:', error);
      // Return default config as fallback
      return {
        store_name: 'Boutique Élégance',
        primary_color: '#2BC0E4',
        secondary_color: '#EAECC6',
        background_color: '#FAFAFA',
        text_color: '#1F2937',
        currency_code: 'XAF',
        whatsapp_number: '',
        mtn_number: '',
        orange_number: '',
        contact_email: '',
        contact_phone: ''
      };
    }
  },

  async updateConfig(config) {
    try {
      const response = await fetch(`${API_URL}/config`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });
      if (!response.ok) throw new Error('Failed to update config');
      return await response.json();
    } catch (error) {
      console.error('Error updating config:', error);
      throw error;
    }
  }
};
