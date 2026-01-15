import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Package, 
  ShoppingBag, 
  Tags, 
  DollarSign, 
  Plus, 
  ArrowRight,
  LogOut,
  Settings,
  AlertTriangle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { useConfig } from '@/context/ConfigContext';
import { productsService, categoriesService, ordersService } from '@/lib/localdb';
import { getCurrencySymbol } from '@/lib/utils';

const StatCard = ({ title, value, icon: Icon, color, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow border border-gray-100"
  >
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <h3 className="text-2xl font-bold mt-1 text-gray-900">{value}</h3>
      </div>
      <div className={`p-3 rounded-lg ${color}`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
    </div>
  </motion.div>
);

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { config } = useConfig();
  const currencySymbol = getCurrencySymbol(config?.currency_code || 'XAF');
  const [stats, setStats] = useState({
    products: 0,
    categories: 0,
    orders: 0,
    revenue: 0
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [lowStockProducts, setLowStockProducts] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const products = await productsService.getAll();
        const categories = await categoriesService.getAll();
        const orders = await ordersService.getAll();

        const revenue = orders
          .filter(o => o.status === 'completed')
          .reduce((sum, order) => sum + (parseFloat(order.total_amount) || 0), 0);

        // Identifier les produits en rupture ou stock faible
        const lowStock = products.filter(p => p.stock <= 3).sort((a, b) => a.stock - b.stock);

        setStats({
          products: products.length,
          categories: categories.length,
          orders: orders.length,
          revenue: revenue
        });

        setRecentOrders(orders.slice(0, 5));
        setLowStockProducts(lowStock);
      } catch (error) {
        console.error('Error loading dashboard data:', error);
      }
    };

    loadData();
  }, []);

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--color-background)' }}>
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-xl" style={{ backgroundColor: 'var(--color-primary)' }}>
               A
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Tableau de bord</h1>
              <p className="text-sm text-gray-500">Bienvenue, {user?.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/">
              <Button variant="ghost">Voir le site</Button>
            </Link>
            <Link to="/admin/settings">
              <Button className="text-white hover:opacity-90" style={{ backgroundColor: 'var(--color-primary)' }}>
                <Settings className="w-4 h-4 mr-2" />
                Configuration
              </Button>
            </Link>
            <Button variant="outline" onClick={logout} className="text-red-600 hover:text-red-700 hover:bg-red-50">
              <LogOut className="w-4 h-4 mr-2" />
              Déconnexion
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard 
            title="Total Produits" 
            value={stats.products} 
            icon={Package} 
            color="bg-blue-500" 
            delay={0.1} 
          />
          <StatCard 
            title="Catégories" 
            value={stats.categories} 
            icon={Tags} 
            color="bg-purple-500" 
            delay={0.2} 
          />
          <StatCard 
            title="Commandes" 
            value={stats.orders} 
            icon={ShoppingBag} 
            color="bg-orange-500" 
            delay={0.3} 
          />
          <StatCard 
            title="Revenus" 
            value={`${(stats.revenue || 0).toFixed(2)} ${currencySymbol}`} 
            icon={DollarSign} 
            color="bg-green-500" 
            delay={0.4} 
          />
        </div>

        {/* Stock Alerts */}
        {lowStockProducts.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 bg-red-50 border border-red-200 rounded-xl p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="w-6 h-6 text-red-600" />
              <h3 className="text-lg font-bold text-red-900">
                Alerte Stock - {lowStockProducts.length} produit(s)
              </h3>
            </div>
            <div className="space-y-3">
              {lowStockProducts.map((product) => (
                <div key={product.id} className="flex justify-between items-center bg-white p-3 rounded-lg border border-red-100">
                  <div>
                    <p className="font-medium text-gray-900">{product.name}</p>
                    <p className="text-sm text-gray-500">ID: {product.id}</p>
                  </div>
                  <div className="text-right">
                    <div className={`text-lg font-bold ${
                      product.stock === 0 ? 'text-red-600' : 'text-orange-600'
                    }`}>
                      {product.stock} {product.stock === 0 ? '❌ Rupture' : 'Stock faible'}
                    </div>
                    <Link to="/admin/products">
                      <button className="text-blue-600 hover:underline text-sm mt-1">
                        Gérer →
                      </button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Quick Actions & Recent Orders */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content - Recent Orders */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Commandes récentes</h2>
              <Link to="/admin/orders">
                <Button variant="ghost" style={{ color: 'var(--color-primary)' }}>
                  Voir tout <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Client</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Montant</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {recentOrders.length > 0 ? (
                      recentOrders.map((order) => (
                        <tr key={order.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{order.customer_name}</div>
                            <div className="text-sm text-gray-500">{order.customer_email}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(order.created_at).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {(parseFloat(order.total_amount) || 0).toFixed(2)} {currencySymbol}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              order.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {order.status === 'completed' ? 'Complété' : 'En attente'}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="4" className="px-6 py-8 text-center text-gray-500">
                          Aucune commande récente
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Sidebar - Quick Actions */}
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-gray-900">Actions rapides</h2>
            <div className="grid gap-4">
              <Link to="/admin/products">
                <Button className="w-full justify-start h-14 text-lg bg-white text-gray-900 border hover:bg-gray-50">
                  <Package className="w-5 h-5 mr-3" style={{ color: 'var(--color-primary)' }} />
                  Gérer les produits
                </Button>
              </Link>
              <Link to="/admin/categories">
                <Button className="w-full justify-start h-14 text-lg bg-white text-gray-900 border hover:bg-gray-50">
                  <Tags className="w-5 h-5 mr-3" style={{ color: 'var(--color-primary)' }} />
                  Gérer les catégories
                </Button>
              </Link>
              <Link to="/admin/orders">
                <Button className="w-full justify-start h-14 text-lg bg-white text-gray-900 border hover:bg-gray-50">
                  <ShoppingBag className="w-5 h-5 mr-3" style={{ color: 'var(--color-primary)' }} />
                  Gérer les commandes
                </Button>
              </Link>
              
              <div className="pt-4">
                <Button 
                  className="w-full text-white h-12" 
                  style={{ backgroundColor: 'var(--color-primary)' }}
                  onClick={() => navigate('/admin/products?new=true')}
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Nouveau Produit
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm">
            © {new Date().getFullYear()} {config?.store_name || 'E-Commerce'}. Tous droits réservés.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default AdminDashboard;