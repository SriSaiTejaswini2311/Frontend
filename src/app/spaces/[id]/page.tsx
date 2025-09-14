'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import Image from 'next/image';
import { useAuth } from '@/context/AuthContext';
import PaymentProcessor from '@/components/PaymentProcessor';

interface Space {
  _id: string;
  name: string;
  description: string;
  address: string;
  capacity: number;
  amenities: string[];
  images: string[];
  pricingRules: any[];
}

export default function SpaceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const spaceId = params.id as string;
  const [space, setSpace] = useState<Space | null>(null);
  const [loading, setLoading] = useState(true);
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [reservation, setReservation] = useState<any>(null);
  const [error, setError] = useState('');
  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    const fetchSpace = async () => {
      try {
        const response = await api.get(`/spaces/${spaceId}`);
        setSpace(response.data);
      } catch (error: any) {
        setError(error.response?.data?.message || 'Error fetching space');
        console.error('Error fetching space:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSpace();
  }, [spaceId]);

  const handleBooking = async () => {
    if (!user) {
      router.push('/login');
      return;
    }

    try {
      const response = await api.post('/reservations', {
        spaceId,
        startTime,
        endTime,
        promoCode,
      });
      setReservation(response.data);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Error creating booking');
      console.error('Error creating booking:', error);
    }
  };

  const handlePaymentSuccess = () => {
    alert('Payment successful! Booking confirmed.');
    router.push('/reservations');
  };

  if (loading || authLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (!space) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error || 'Space not found'}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <div className="relative h-96 w-full">
            <Image
              src={space.images[0] || '/placeholder-space.jpg'}
              alt={space.name}
              fill
              className="object-cover rounded-lg"
              priority
            />
          </div>
        </div>
        <div>
          <h1 className="text-3xl font-bold mb-4">{space.name}</h1>
          <p className="text-gray-600 mb-4">{space.description}</p>
          <p className="text-gray-600 mb-4">{space.address}</p>
          <p className="text-gray-600 mb-4">Capacity: {space.capacity} people</p>
          <div className="mb-4">
            <h2 className="text-xl font-semibold mb-2">Amenities</h2>
            <ul className="list-disc list-inside">
              {space.amenities.map((amenity, index) => (
                <li key={index}>{amenity}</li>
              ))}
            </ul>
          </div>
          <div className="mb-4">
            <h2 className="text-xl font-semibold mb-2">Pricing</h2>
            <p>₹{space.pricingRules[0]?.rate || 'N/A'} per hour</p>
          </div>
          
          {!reservation ? (
            <div className="mb-4">
              <h2 className="text-xl font-semibold mb-2">Book Now</h2>
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label htmlFor="start-time" className="block mb-1">Start Time</label>
                  <input
                    type="datetime-local"
                    id="start-time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full p-2 border rounded"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="end-time" className="block mb-1">End Time</label>
                  <input
                    type="datetime-local"
                    id="end-time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full p-2 border rounded"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="promo-code" className="block mb-1">Promo Code (Optional)</label>
                  <input
                    type="text"
                    id="promo-code"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    className="w-full p-2 border rounded"
                  />
                </div>
              </div>
              <button
                onClick={handleBooking}
                disabled={!startTime || !endTime}
                className="bg-blue-600 text-white px-6 py-3 rounded hover:bg-blue-700 disabled:bg-gray-400 mt-4"
              >
                Book Now
              </button>
            </div>
          ) : (
            <div className="mb-4">
              <h2 className="text-xl font-semibold mb-2">Complete Payment</h2>
              <p className="mb-2">Total Amount: ₹{reservation.totalAmount}</p>
              {reservation.discountAmount > 0 && (
                <p className="mb-2">Discount: ₹{reservation.discountAmount}</p>
              )}
              <PaymentProcessor
                reservation={reservation}
                onSuccess={handlePaymentSuccess}
                onError={setError}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}