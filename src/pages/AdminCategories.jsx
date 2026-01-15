import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { categoriesService, productsService } from '@/lib/localdb';
import CategoryForm from '@/components/CategoryForm';

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const { toast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const categoriesData = await categoriesService.getAll();
      const productsData = await productsService.getAll();
      setCategories(categoriesData);
      setProducts(productsData);
    } catch (error) {
      console.error('Error loading data:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible de charger les données',
        variant: 'destructive'
      });
    }
  };

  const handleSave = async (categoryData) => {
    try {
      if (editingCategory?.id) {
        await categoriesService.update(editingCategory.id, categoryData);
      } else {
        await categoriesService.create(categoryData);
      }
      
      toast({
        title: "Succès",
        description: `Catégorie ${editingCategory ? 'modifiée' : 'ajoutée'} avec succès`,
      });
      
      setIsFormOpen(false);
      setEditingCategory(null);
      loadData();
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Une erreur est survenue",
        variant: "destructive"
      });
    }
  };

  const handleDelete = async (id) => {
    // Check if category has products
    const hasProducts = products.some(p => p.category_id === id);
    if (hasProducts) {
      toast({
        title: "Impossible de supprimer",
        description: "Cette catégorie contient des produits. Veuillez d'abord les supprimer ou les déplacer.",
        variant: "destructive"
      });
      return;
    }

    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette catégorie ?')) {
      try {
        await categoriesService.delete(id);
        toast({
          title: "Supprimée",
          description: "La catégorie a été supprimée",
        });
        loadData();
      } catch (error) {
        toast({
          title: "Erreur",
          description: "Impossible de supprimer la catégorie",
          variant: "destructive"
        });
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] p-4 sm:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Link to="/admin/dashboard">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Gestion des Catégories</h1>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold">Toutes les catégories</h2>
            <Button 
              onClick={() => { setEditingCategory(null); setIsFormOpen(true); }}
              className="bg-[#2BC0E4] hover:bg-[#2BC0E4]/90"
            >
              <Plus className="w-4 h-4 mr-2" />
              Ajouter une catégorie
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nom</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Produits</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {categories.map((category) => {
                  const productCount = products.filter(p => p.category_id === category.id).length;
                  return (
                    <tr key={category.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{category.name}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-500 line-clamp-1">{category.description || '-'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {productCount}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="mr-2"
                          onClick={() => { setEditingCategory(category); setIsFormOpen(true); }}
                        >
                          <Pencil className="w-4 h-4 text-blue-600" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(category.id)}
                          disabled={productCount > 0}
                          className={productCount > 0 ? "opacity-50 cursor-not-allowed" : ""}
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {isFormOpen && (
        <CategoryForm 
          category={editingCategory}
          onSave={handleSave}
          onCancel={() => { setIsFormOpen(false); setEditingCategory(null); }}
        />
      )}
    </div>
  );
};

export default AdminCategories;