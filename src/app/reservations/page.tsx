'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

interface Reservation {
  _id: string;
  space: any;
  startTime: string;
  endTime: string;
  totalAmount: number;
  status: string;
  checkInTime?: string;
  checkOutTime?: string;
}

export default function ReservationsPage() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }

    const fetchReservations = async () => {
      try {
        const response = await api.get('/reservations');
        setReservations(response.data);
      } catch (error: any) {
        setError(error.response?.data?.message || 'Failed to fetch reservations');
        console.error('Error fetching reservations:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchReservations();
  }, [user, router]);

  const handleCancel = async (id: string) => {
    if (!confirm('Are you sure you want to cancel this reservation?')) {
      return;
    }

    try {
      await api.patch(`/reservations/${id}/cancel`);
      setReservations(reservations.map(res => 
        res._id === id ? { ...res, status: 'cancelled' } : res
      ));
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to cancel reservation');
      console.error('Error cancelling reservation:', error);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">My Reservations</h1>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}
      
      {reservations.length === 0 ? (
        <div className="text-center py-12">
          <h2 className="text-2xl font-semibold text-gray-600">No reservations found</h2>
          <p className="text-gray-500 mt-2">
            <a href="/spaces" className="text-blue-600 hover:underline">Browse spaces</a> to make your first reservation.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {reservations.map(reservation => (
            <div key={reservation._id} className="bg-white rounded-lg shadow-md p-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-semibold">{reservation.space.name}</h3>
                  <p className="text-gray-600">{reservation.space.address}</p>
                  <p className="text-gray-600">
                    {new Date(reservation.startTime).toLocaleString()} - 
                    {new Date(reservation.endTime).toLocaleString()}
                  </p>
                  <p className="text-gray-600">Total: ₹{reservation.totalAmount}</p>
                  <span className={`inline-block px-2 py-1 rounded text-sm mt-2 ${
                    reservation.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                    reservation.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    reservation.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                    reservation.status === 'checked_in' ? 'bg-blue-100 text-blue-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {reservation.status.replace('_', ' ').toUpperCase()}
                  </span>
                </div>
                <div className="flex flex-col space-y-2">
                  {reservation.status === 'pending' && (
                    <button
                      onClick={() => handleCancel(reservation._id)}
                      className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                    >
                      Cancel
                    </button>
                  )}
                  {reservation.status === 'confirmed' && (
                    <button
                      onClick={() => handleCancel(reservation._id)}
                      className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}