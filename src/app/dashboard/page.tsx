'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

interface Space {
  _id: string;
  name: string;
  description: string;
  address: string;
  capacity: number;
  amenities: string[];
}

interface Reservation {
  _id: string;
  space: any;
  user: any;
  startTime: string;
  endTime: string;
  totalAmount: number;
  status: string;
}

export default function DashboardPage() {
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [spacesResponse, reservationsResponse] = await Promise.all([
          api.get('/spaces/my/spaces'),
          api.get('/reservations'),
        ]);
        
        setSpaces(spacesResponse.data);
        setReservations(reservationsResponse.data);
      } catch (error: any) {
        setError(error.response?.data?.message || 'Failed to fetch data');
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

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
      <h1 className="text-3xl font-bold mb-6">Brand Owner Dashboard</h1>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">My Spaces</h2>
            <Link href="/dashboard/spaces/create" className="bg-blue-600 text-white px-3 py-1 rounded text-sm">
              Add New Space
            </Link>
          </div>
          
          {spaces.length === 0 ? (
            <p className="text-gray-500">No spaces found. <Link href="/dashboard/spaces/create" className="text-blue-600 hover:underline">Create your first space</Link>.</p>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {spaces.map(space => (
                <div key={space._id} className="bg-white rounded-lg shadow-md p-4">
                  <h3 className="text-lg font-semibold">{space.name}</h3>
                  <p className="text-gray-600">{space.address}</p>
                  <p className="text-gray-600">Capacity: {space.capacity} people</p>
                  <div className="mt-2 flex space-x-2">
                    <Link href={`/dashboard/spaces/${space._id}/edit`} className="bg-yellow-500 text-white px-2 py-1 rounded text-xs">
                      Edit
                    </Link>
                    <Link href={`/dashboard/spaces/${space._id}/pricing`} className="bg-green-500 text-white px-2 py-1 rounded text-xs">
                      Pricing
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div>
          <h2 className="text-xl font-semibold mb-4">Recent Reservations</h2>
          
          {reservations.length === 0 ? (
            <p className="text-gray-500">No reservations found.</p>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {reservations.slice(0, 5).map(reservation => (
                <div key={reservation._id} className="bg-white rounded-lg shadow-md p-4">
                  <h3 className="text-lg font-semibold">{reservation.space.name}</h3>
                  <p className="text-gray-600">{reservation.user.name}</p>
                  <p className="text-gray-600">
                    {new Date(reservation.startTime).toLocaleString()} - 
                    {new Date(reservation.endTime).toLocaleString()}
                  </p>
                  <p className="text-gray-600">Total: ₹{reservation.totalAmount}</p>
                  <span className={`inline-block px-2 py-1 rounded text-xs mt-2 ${
                    reservation.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                    reservation.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    reservation.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                    reservation.status === 'checked_in' ? 'bg-blue-100 text-blue-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {reservation.status.replace('_', ' ').toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}