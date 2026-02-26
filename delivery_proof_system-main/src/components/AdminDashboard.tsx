import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { deliveryAPI } from '../services/api';
import {
  Shield,
  LogOut,
  CheckCircle2,
  XCircle,
  MapPin,
  Clock,
  AlertTriangle
} from 'lucide-react';

interface Delivery {
  id: string;
  photo_url: string;
  latitude: number;
  longitude: number;
  otp: string;
  otp_verified: boolean;
  resolved: boolean;
  created_at: string;
  resolved_at: string | null;
  driver: {
    id: string;
    name: string;
    email: string;
  };
}

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useEffect(() => {
    loadDeliveries();
  }, []);

  const loadDeliveries = async () => {
    try {
      setLoading(true);
      const { deliveries: data } = await deliveryAPI.getDeliveries();
      setDeliveries(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load deliveries');
    } finally {
      setLoading(false);
    }
  };

  const handleResolve = async (id: string) => {
    try {
      await deliveryAPI.resolveDelivery(id);
      loadDeliveries();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to resolve delivery');
    }
  };

  const handleDispute = async (id: string) => {
    try {
      await deliveryAPI.markDisputed(id); // make sure backend route exists
      loadDeliveries();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to mark as disputed');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-slate-700" />
            <h1 className="text-xl font-bold text-slate-800">
              Admin Dashboard
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-slate-600">{user?.name}</span>
            <button
              onClick={logout}
              className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:text-slate-800 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-bold text-slate-800 mb-6">
            All Deliveries
          </h2>

          {loading ? (
            <div className="text-center py-12 text-slate-500">
              Loading deliveries...
            </div>
          ) : deliveries.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              No deliveries found
            </div>
          ) : (
            <div className="space-y-6">
              {deliveries.map((delivery) => (
                <div
                  key={delivery.id}
                  className="border border-slate-200 rounded-lg p-6 hover:border-slate-300 transition-colors"
                >
                  <div className="flex flex-col lg:flex-row gap-6">
                    <div className="lg:w-1/3">
                      <img
                        src={delivery.photo_url}
                        alt="Delivery proof"
                        className="w-full h-48 object-cover rounded-lg cursor-pointer"
                        onClick={() => setSelectedImage(delivery.photo_url)}
                      />
                    </div>

                    <div className="lg:w-2/3 space-y-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="text-lg font-semibold text-slate-800">
                            Driver: {delivery.driver.name}
                          </h3>
                          <p className="text-sm text-slate-500">
                            {delivery.driver.email}
                          </p>
                        </div>

                        <div className="flex gap-2">
                          {delivery.otp_verified ? (
                            <div className="flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                              <CheckCircle2 className="w-4 h-4" />
                              Verified
                            </div>
                          ) : (
                            <div className="flex items-center gap-1 px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm">
                              <XCircle className="w-4 h-4" />
                              Not Verified
                            </div>
                          )}

                          {delivery.resolved ? (
                            <div className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                              Resolved
                            </div>
                          ) : (
                            <div className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm font-medium">
                              Pending
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="flex items-center gap-2 text-slate-600">
                          <MapPin className="w-4 h-4" />
                          <a
                            href={`https://www.google.com/maps?q=${delivery.latitude},${delivery.longitude}`}
                            target="_blank"
                            className="text-blue-600 underline"
                          >
                            View Location
                          </a>
                        </div>

                        <div className="flex items-center gap-2 text-slate-600">
                          <Clock className="w-4 h-4" />
                          <span>
                            {new Date(delivery.created_at).toLocaleString()}
                          </span>
                        </div>
                      </div>

                      <div className="bg-slate-50 rounded-lg p-3">
                        <p className="text-sm">
                          <span className="font-medium">OTP:</span>{' '}
                          <span className="font-mono text-lg">
                            {delivery.otp}
                          </span>
                        </p>
                      </div>

                      {!delivery.resolved && (
                        <div className="flex gap-3">
                          <button
                            onClick={() => handleResolve(delivery.id)}
                            className="px-5 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                          >
                            Mark as Resolved
                          </button>

                          <button
                            onClick={() => handleDispute(delivery.id)}
                            className="px-5 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                          >
                            Mark as Disputed
                          </button>
                        </div>
                      )}

                      {delivery.resolved && delivery.resolved_at && (
                        <p className="text-sm text-slate-500">
                          Resolved on:{' '}
                          {new Date(delivery.resolved_at).toLocaleString()}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {selectedImage && (
        <div
          className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50"
          onClick={() => setSelectedImage(null)}
        >
          <img
            src={selectedImage}
            alt="Full"
            className="max-w-full max-h-full rounded-lg"
          />
        </div>
      )}
    </div>
  );
}