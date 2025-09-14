'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

export default function CreateSpacePage() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [capacity, setCapacity] = useState('');
  const [amenities, setAmenities] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { user } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!user || user.role !== 'brand_owner') {
      setError('Only brand owners can create spaces');
      setLoading(false);
      return;
    }

    try {
      const amenitiesArray = amenities.split(',').map(item => item.trim()).filter(item => item);
      
      const response = await api.post('/spaces', {
        name,
        description,
        address,
        capacity: parseInt(capacity),
        amenities: amenitiesArray,
        images: [], // You can add image upload later
        pricingRules: [
          {
            type: 'hourly',
            rate: 100 // Default rate, can be made configurable
          }
        ]
      });

      router.push('/dashboard');
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to create space');
    } finally {
      setLoading(false);
    }
  };

  if (!user || user.role !== 'brand_owner') {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          Only brand owners can access this page.
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Create New Space</h1>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="max-w-2xl">
        <div className="mb-4">
          <label htmlFor="name" className="block mb-2 font-semibold">
            Space Name
          </label>
          <input
            type="text"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full p-2 border rounded"
            required
          />
        </div>
        
        <div className="mb-4">
          <label htmlFor="description" className="block mb-2 font-semibold">
            Description
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full p-2 border rounded"
            rows={3}
            required
          />
        </div>
        
        <div className="mb-4">
          <label htmlFor="address" className="block mb-2 font-semibold">
            Address
          </label>
          <input
            type="text"
            id="address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full p-2 border rounded"
            required
          />
        </div>
        
        <div className="mb-4">
          <label htmlFor="capacity" className="block mb-2 font-semibold">
            Capacity
          </label>
          <input
            type="number"
            id="capacity"
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            className="w-full p-2 border rounded"
            min="1"
            required
          />
        </div>
        
        <div className="mb-4">
          <label htmlFor="amenities" className="block mb-2 font-semibold">
            Amenities (comma-separated)
          </label>
          <input
            type="text"
            id="amenities"
            value={amenities}
            onChange={(e) => setAmenities(e.target.value)}
            className="w-full p-2 border rounded"
            placeholder="Wi-Fi, Projector, Whiteboard, Coffee"
          />
        </div>
        
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading ? 'Creating...' : 'Create Space'}
        </button>
      </form>
    </div>
  );
}