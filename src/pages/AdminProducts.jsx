import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, Pencil, Trash2, Search, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { productsService, categoriesService } from '@/lib/localdb';
import ProductForm from '@/components/ProductForm';
import { useConfig } from '@/context/ConfigContext';
import { getCurrencySymbol } from '@/lib/utils';

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const { toast } = useToast();
  const { config } = useConfig();
  const [searchParams] = useSearchParams();
  const currencySymbol = getCurrencySymbol(config?.currency_code || 'XAF');

  useEffect(() => {
    console.log('AdminProducts component mounted or searchParams changed');
    loadData();
    // Ouvrir le modal si le paramètre 'new' est présent
    if (searchParams.get('new') === 'true') {
      console.log('Opening form modal for new product');
      setIsFormOpen(true);
    }
  }, [searchParams]);

  const loadData = async () => {
    try {
      console.log('Loading products and categories...');
      const productsData = await productsService.getAll();
      console.log('Products loaded:', productsData);
      const categoriesData = await categoriesService.getAll();
      console.log('Categories loaded:', categoriesData);
      setProducts(productsData);
      setCategories(categoriesData);
    } catch (error) {
      console.error('Error loading data:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible de charger les données: ' + error.message,
        variant: 'destructive'
      });
    }
  };

  const handleSave = async (productData) => {
    try {
      console.log('Saving product:', productData);
      if (editingProduct?.id) {
        console.log('Updating existing product:', editingProduct.id);
        await productsService.update(editingProduct.id, productData);
      } else {
        console.log('Creating new product');
        await productsService.create(productData);
      }
      
      toast({
        title: "Succès",
        description: `Produit ${editingProduct ? 'modifié' : 'ajouté'} avec succès`,
      });
      
      setIsFormOpen(false);
      setEditingProduct(null);
      console.log('Calling loadData after successful save');
      await loadData();
      console.log('loadData completed successfully');
    } catch (error) {
      console.error('Error saving product:', error);
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de l'enregistrement: " + error.message,
        variant: "destructive"
      });
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) {
      try {
        await productsService.delete(id);
        toast({
          title: "Supprimé",
          description: "Le produit a été supprimé",
        });
        loadData();
      } catch (error) {
        toast({
          title: "Erreur",
          description: "Impossible de supprimer le produit",
          variant: "destructive"
        });
      }
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || product.category_id === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-[#FAFAFA] p-4 sm:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Link to="/admin/dashboard">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Gestion des Produits</h1>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4 justify-between items-center mb-6">
            <div className="flex gap-4 w-full md:w-auto flex-1">
              <div className="relative flex-1 md:max-w-sm">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Rechercher un produit..."
                  className="pl-9"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <select
                className="h-10 rounded-md border border-input bg-background px-3 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="all">Toutes catégories</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            
            <Button 
              onClick={() => { setEditingProduct(null); setIsFormOpen(true); }}
              className="w-full md:w-auto bg-[#2BC0E4] hover:bg-[#2BC0E4]/90"
            >
              <Plus className="w-4 h-4 mr-2" />
              Ajouter un produit
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Produit</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Catégorie</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Prix</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stock</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-10 w-10 flex-shrink-0 rounded-full bg-gray-100 overflow-hidden">
                          {product.image_url ? (
                            <img 
                              className="h-10 w-10 rounded-full object-cover" 
                              src={product.image_url} 
                              alt={product.name}
                              onError={(e) => {
                                e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Crect fill="%23E5E7EB" width="100" height="100"/%3E%3C/svg%3E';
                              }}
                            />
                          ) : (
                            <div className="w-10 h-10 bg-gray-300 flex items-center justify-center">
                              <span className="text-xs text-gray-600">N/A</span>
                            </div>
                          )}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{product.name}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">
                        {categories.find(c => c.id === product.category_id)?.name || 'Inconnue'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {(parseFloat(product.price) || 0).toFixed(2)} {currencySymbol}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        product.stock > 10 ? 'bg-green-100 text-green-800' : 
                        product.stock > 0 ? 'bg-yellow-100 text-yellow-800' : 
                        'bg-red-100 text-red-800'
                      }`}>
                        {product.stock}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="mr-2"
                        onClick={() => { setEditingProduct(product); setIsFormOpen(true); }}
                      >
                        <Pencil className="w-4 h-4 text-blue-600" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(product.id)}
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {isFormOpen && (
        <ProductForm 
          product={editingProduct}
          onSave={handleSave}
          onCancel={() => { setIsFormOpen(false); setEditingProduct(null); }}
        />
      )}
    </div>
  );
};

export default AdminProducts;
