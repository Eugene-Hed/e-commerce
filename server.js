import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import pool, { query } from './src/lib/db.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.SERVER_PORT || 5000;

// Créer le dossier uploads s'il n'existe pas
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configurer multer pour les uploads d'images
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'product-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (req, file, cb) => {
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Format de fichier non autorisé'));
    }
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(uploadDir));

// ============== UTILITY FUNCTIONS ==============
// Fonction pour supprimer un fichier image
const deleteImageFile = (imageUrl) => {
  if (!imageUrl) return;
  
  // Extraire le nom du fichier de l'URL
  const filename = imageUrl.split('/').pop();
  const filepath = path.join(uploadDir, filename);
  
  // Vérifier si le fichier existe et le supprimer
  if (fs.existsSync(filepath)) {
    try {
      fs.unlinkSync(filepath);
      console.log(`Deleted image: ${filename}`);
    } catch (err) {
      console.error(`Error deleting image ${filename}:`, err);
    }
  }
};

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// ============== IMAGE UPLOAD ==============
app.post('/api/upload', upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Aucun fichier fourni' });
    }
    
    const imageUrl = `/uploads/${req.file.filename}`;
    res.json({ 
      success: true, 
      imageUrl,
      filename: req.file.filename 
    });
  } catch (err) {
    console.error('Error uploading image:', err);
    res.status(500).json({ error: 'Erreur lors de l\'upload' });
  }
});

// ============== CATEGORIES ==============
app.get('/api/categories', async (req, res) => {
  try {
    const result = await query('SELECT * FROM categories ORDER BY name');
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching categories:', err);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

app.post('/api/categories', async (req, res) => {
  const { name, description } = req.body;
  try {
    const result = await query(
      'INSERT INTO categories (name, description) VALUES ($1, $2) RETURNING *',
      [name, description]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error creating category:', err);
    res.status(500).json({ error: 'Failed to create category' });
  }
});

app.put('/api/categories/:id', async (req, res) => {
  const { id } = req.params;
  const { name, description } = req.body;
  try {
    const result = await query(
      'UPDATE categories SET name = $1, description = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 RETURNING *',
      [name, description, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Category not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error updating category:', err);
    res.status(500).json({ error: 'Failed to update category' });
  }
});

app.delete('/api/categories/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await query('DELETE FROM categories WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Category not found' });
    }
    res.json({ message: 'Category deleted successfully' });
  } catch (err) {
    console.error('Error deleting category:', err);
    res.status(500).json({ error: 'Failed to delete category' });
  }
});

// ============== PRODUCTS ==============
app.get('/api/products', async (req, res) => {
  const { category_id } = req.query;
  try {
    let result;
    if (category_id) {
      result = await query('SELECT * FROM products WHERE category_id = $1 ORDER BY name', [category_id]);
    } else {
      result = await query('SELECT * FROM products ORDER BY name');
    }
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching products:', err);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

app.get('/api/products/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await query('SELECT * FROM products WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error fetching product:', err);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

app.post('/api/products', async (req, res) => {
  const { name, description, price, category_id, image_url, stock } = req.body;
  try {
    const result = await query(
      'INSERT INTO products (name, description, price, category_id, image_url, stock) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [name, description, price, category_id, image_url, stock]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error creating product:', err);
    res.status(500).json({ error: 'Failed to create product' });
  }
});

app.put('/api/products/:id', async (req, res) => {
  const { id } = req.params;
  const { name, description, price, category_id, image_url, stock } = req.body;
  try {
    // Récupérer l'ancienne image
    const oldProductResult = await query('SELECT image_url FROM products WHERE id = $1', [id]);
    const oldImageUrl = oldProductResult.rows.length > 0 ? oldProductResult.rows[0].image_url : null;
    
    const result = await query(
      'UPDATE products SET name = $1, description = $2, price = $3, category_id = $4, image_url = $5, stock = $6, updated_at = CURRENT_TIMESTAMP WHERE id = $7 RETURNING *',
      [name, description, price, category_id, image_url, stock, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    // Si l'image a changé et l'ancienne était une image uploadée, la supprimer
    if (oldImageUrl && image_url !== oldImageUrl && oldImageUrl.includes('/uploads/')) {
      deleteImageFile(oldImageUrl);
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error updating product:', err);
    res.status(500).json({ error: 'Failed to update product' });
  }
});

app.delete('/api/products/:id', async (req, res) => {
  const { id } = req.params;
  try {
    // Récupérer le produit pour obtenir l'URL de l'image
    const productResult = await query('SELECT image_url FROM products WHERE id = $1', [id]);
    if (productResult.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    const imageUrl = productResult.rows[0].image_url;
    
    // Supprimer le produit
    const result = await query('DELETE FROM products WHERE id = $1 RETURNING *', [id]);
    
    // Supprimer l'image si elle existe
    if (imageUrl) {
      deleteImageFile(imageUrl);
    }
    
    res.json({ message: 'Product deleted successfully' });
  } catch (err) {
    console.error('Error deleting product:', err);
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

// ============== ORDERS ==============
app.get('/api/orders', async (req, res) => {
  try {
    const result = await query('SELECT * FROM orders ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching orders:', err);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

app.post('/api/orders', async (req, res) => {
  const { customer_email, customer_name, customer_phone, total_amount, items, payment_method, payment_proof, notes } = req.body;
  
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    // Create order
    const orderResult = await client.query(
      'INSERT INTO orders (customer_email, customer_name, customer_phone, total_amount, payment_method, payment_proof, notes, status) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *',
      [customer_email, customer_name, customer_phone, total_amount, payment_method, payment_proof || null, notes, 'pending']
    );
    const order = orderResult.rows[0];
    
    // Add order items
    for (const item of items) {
      // Vérifier que le stock est suffisant
      const stockCheck = await client.query(
        'SELECT stock FROM products WHERE id = $1',
        [item.product_id]
      );
      
      if (stockCheck.rows.length === 0) {
        throw new Error(`Produit ${item.product_id} non trouvé`);
      }
      
      const currentStock = parseInt(stockCheck.rows[0].stock);
      if (currentStock < item.quantity) {
        throw new Error(`Stock insuffisant pour le produit ${item.product_id}. Stock disponible: ${currentStock}`);
      }
      
      await client.query(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ($1, $2, $3, $4)',
        [order.id, item.product_id, item.quantity, item.price]
      );
      
      // Update product stock
      await client.query(
        'UPDATE products SET stock = stock - $1 WHERE id = $2',
        [item.quantity, item.product_id]
      );
    }
    
    await client.query('COMMIT');
    res.status(201).json(order);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Error creating order:', err);
    res.status(500).json({ error: 'Failed to create order' });
  } finally {
    client.release();
  }
});

app.get('/api/orders/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const orderResult = await query('SELECT * FROM orders WHERE id = $1', [id]);
    if (orderResult.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    const itemsResult = await query('SELECT * FROM order_items WHERE order_id = $1', [id]);
    res.json({
      ...orderResult.rows[0],
      items: itemsResult.rows
    });
  } catch (err) {
    console.error('Error fetching order:', err);
    res.status(500).json({ error: 'Failed to fetch order' });
  }
});

app.put('/api/orders/:id', async (req, res) => {
  const { id } = req.params;
  const { status, notes } = req.body;
  try {
    const result = await query(
      'UPDATE orders SET status = $1, notes = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 RETURNING *',
      [status, notes, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error updating order:', err);
    res.status(500).json({ error: 'Failed to update order' });
  }
});

app.delete('/api/orders/:id', async (req, res) => {
  const { id } = req.params;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Delete order items first (foreign key constraint)
    await client.query('DELETE FROM order_items WHERE order_id = $1', [id]);

    // Delete the order
    const result = await client.query('DELETE FROM orders WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Order not found' });
    }

    await client.query('COMMIT');
    res.json({ success: true, message: 'Order deleted', order: result.rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Error deleting order:', err);
    res.status(500).json({ error: 'Failed to delete order' });
  } finally {
    client.release();
  }
});

// ============== SITE CONFIGURATION ==============
app.get('/api/config', async (req, res) => {
  try {
    const result = await query('SELECT * FROM site_config LIMIT 1');
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Configuration not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error fetching config:', err);
    res.status(500).json({ error: 'Failed to fetch configuration' });
  }
});

app.put('/api/config', async (req, res) => {
  const body = req.body;

  try {
    // Construire dynamiquement la requête UPDATE avec les champs fournis
    const updates = [];
    const values = [];
    let paramIndex = 1;

    // Récupérer d'abord la configuration actuelle
    const currentConfig = await query('SELECT * FROM site_config WHERE id = 1');
    if (currentConfig.rows.length === 0) {
      return res.status(404).json({ error: 'Configuration not found' });
    }

    const currentData = currentConfig.rows[0];

    // Fusionner les données: garder les valeurs existantes si non fournies
    const finalData = {
      store_name: body.store_name !== undefined ? body.store_name : currentData.store_name,
      store_description: body.store_description !== undefined ? body.store_description : currentData.store_description,
      store_logo_url: body.store_logo_url !== undefined ? body.store_logo_url : currentData.store_logo_url,
      whatsapp_number: body.whatsapp_number !== undefined ? body.whatsapp_number : currentData.whatsapp_number,
      momo_number: body.momo_number !== undefined ? body.momo_number : currentData.momo_number,
      orange_number: body.orange_number !== undefined ? body.orange_number : currentData.orange_number,
      paypal_email: body.paypal_email !== undefined ? body.paypal_email : currentData.paypal_email,
      primary_color: body.primary_color !== undefined ? body.primary_color : currentData.primary_color,
      secondary_color: body.secondary_color !== undefined ? body.secondary_color : currentData.secondary_color,
      background_color: body.background_color !== undefined ? body.background_color : currentData.background_color,
      text_color: body.text_color !== undefined ? body.text_color : currentData.text_color,
      currency_code: body.currency_code !== undefined ? body.currency_code : currentData.currency_code,
      contact_email: body.contact_email !== undefined ? body.contact_email : currentData.contact_email,
      contact_phone: body.contact_phone !== undefined ? body.contact_phone : currentData.contact_phone,
      address: body.address !== undefined ? body.address : currentData.address,
      instagram_url: body.instagram_url !== undefined ? body.instagram_url : currentData.instagram_url,
      facebook_url: body.facebook_url !== undefined ? body.facebook_url : currentData.facebook_url,
      twitter_url: body.twitter_url !== undefined ? body.twitter_url : currentData.twitter_url
    };

    const result = await query(
      `UPDATE site_config SET 
        store_name = $1,
        store_description = $2,
        store_logo_url = $3,
        whatsapp_number = $4,
        momo_number = $5,
        orange_number = $6,
        paypal_email = $7,
        primary_color = $8,
        secondary_color = $9,
        background_color = $10,
        text_color = $11,
        currency_code = $12,
        contact_email = $13,
        contact_phone = $14,
        address = $15,
        instagram_url = $16,
        facebook_url = $17,
        twitter_url = $18,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = 1
      RETURNING *`,
      [
        finalData.store_name,
        finalData.store_description,
        finalData.store_logo_url,
        finalData.whatsapp_number,
        finalData.momo_number,
        finalData.orange_number,
        finalData.paypal_email,
        finalData.primary_color,
        finalData.secondary_color,
        finalData.background_color,
        finalData.text_color,
        finalData.currency_code,
        finalData.contact_email,
        finalData.contact_phone,
        finalData.address,
        finalData.instagram_url,
        finalData.facebook_url,
        finalData.twitter_url
      ]
    );
    
    // Si le logo a changé et l'ancien était une image uploadée, le supprimer
    if (currentData.store_logo_url && finalData.store_logo_url !== currentData.store_logo_url && currentData.store_logo_url.includes('/uploads/')) {
      deleteImageFile(currentData.store_logo_url);
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error updating config:', err);
    res.status(500).json({ error: 'Failed to update configuration', details: err.message });
  }
});

// ============== HEALTH & START ==============
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 API endpoints available at http://localhost:${PORT}/api`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  await pool.end();
  process.exit(0);
});
