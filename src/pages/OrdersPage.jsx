import { useState, useEffect } from 'react';
import { ChevronDown, Package, Clock, CheckCircle, AlertCircle, Eye, X } from 'lucide-react';
import Navigation from '../components/Navigation';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [selectedPaymentProof, setSelectedPaymentProof] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await fetch('/api/orders');
      if (!response.ok) throw new Error('Failed to fetch orders');
      const data = await response.json();
      setOrders(data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-500" />;
      case 'cancelled':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Package className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'completed':
        return 'Livrée';
      case 'pending':
        return 'En attente';
      case 'cancelled':
        return 'Annulée';
      default:
        return status;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPaymentMethodLabel = (method) => {
    switch (method) {
      case 'mtn':
        return 'MTN Money';
      case 'orange':
        return 'Orange Money';
      case 'delivery':
        return 'À la livraison';
      default:
        return method;
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Mes Commandes</h1>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">Aucune commande pour le moment</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-lg shadow">
                {/* Order Header */}
                <button
                  onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)}
                  className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-4 flex-1">
                    {getStatusIcon(order.status)}
                    <div className="text-left">
                      <p className="font-semibold text-gray-900">
                        Commande #{order.id}
                      </p>
                      <p className="text-sm text-gray-500">
                        {formatDate(order.created_at)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="font-bold text-gray-900">
                        {parseFloat(order.total_amount).toLocaleString('fr-FR', {
                          minimumFractionDigits: 0,
                          maximumFractionDigits: 0
                        })} XAF
                      </p>
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                        {getStatusText(order.status)}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-gray-400 transition-transform ${
                        expandedOrder === order.id ? 'rotate-180' : ''
                      }`}
                    />
                  </div>
                </button>

                {/* Order Details */}
                {expandedOrder === order.id && (
                  <div className="border-t px-6 py-4 bg-gray-50">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Client Info */}
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-3">Informations Client</h3>
                        <div className="space-y-2 text-sm text-gray-600">
                          <p><span className="font-medium">Nom:</span> {order.customer_name}</p>
                          <p><span className="font-medium">Email:</span> {order.customer_email}</p>
                          <p><span className="font-medium">Téléphone:</span> {order.customer_phone || 'Non fourni'}</p>
                        </div>
                      </div>

                      {/* Payment Info */}
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-3">Mode de Paiement</h3>
                        <div className="space-y-2 text-sm text-gray-600">
                          <p><span className="font-medium">Méthode:</span> {getPaymentMethodLabel(order.payment_method)}</p>
                          <p><span className="font-medium">Montant:</span> {parseFloat(order.total_amount).toLocaleString('fr-FR', {
                            minimumFractionDigits: 0,
                            maximumFractionDigits: 0
                          })} XAF</p>
                          {order.notes && (
                            <p><span className="font-medium">Notes:</span> {order.notes}</p>
                          )}
                          {(order.payment_method === 'mtn' || order.payment_method === 'orange') && order.payment_proof && (
                            <button
                              onClick={() => setSelectedPaymentProof(order.payment_proof)}
                              className="mt-2 inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 underline"
                            >
                              <Eye className="w-4 h-4" />
                              Voir la capture de paiement
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Order Items */}
                    {order.items && order.items.length > 0 && (
                      <div className="mt-6">
                        <h3 className="font-semibold text-gray-900 mb-3">Produits</h3>
                        <div className="space-y-2">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between items-center text-sm text-gray-600 pb-2 border-b">
                              <span>Article {idx + 1} x{item.quantity}</span>
                              <span>{parseFloat(item.price).toLocaleString('fr-FR', {
                                minimumFractionDigits: 0,
                                maximumFractionDigits: 0
                              })} XAF</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal pour afficher la capture de paiement */}
      {selectedPaymentProof && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-auto">
            <div className="flex justify-between items-center p-6 border-b">
              <h3 className="text-lg font-bold">Capture d'écran du paiement</h3>
              <button
                onClick={() => setSelectedPaymentProof(null)}
                className="p-2 hover:bg-gray-100 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              <img 
                src={selectedPaymentProof} 
                alt="Capture de paiement"
                className="w-full h-auto rounded-lg border border-gray-200"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
