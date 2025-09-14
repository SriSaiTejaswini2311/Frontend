import Link from 'next/link';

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

interface SpaceCardProps {
  space: Space;
}

export default function SpaceCard({ space }: SpaceCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <div className="h-48 bg-gray-200 flex items-center justify-center">
        {space.images && space.images.length > 0 ? (
          <img
            src={space.images[0]}
            alt={space.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-gray-500">No Image</span>
        )}
      </div>
      
      <div className="p-4">
        <h3 className="text-lg font-semibold mb-2">{space.name}</h3>
        <p className="text-gray-600 text-sm mb-2 line-clamp-2">{space.description}</p>
        <p className="text-gray-500 text-sm mb-2">{space.address}</p>
        <p className="text-gray-500 text-sm mb-3">Capacity: {space.capacity} people</p>
        
        {space.amenities && space.amenities.length > 0 && (
          <div className="mb-3">
            <div className="flex flex-wrap gap-1">
              {space.amenities.slice(0, 3).map((amenity, index) => (
                <span
                  key={index}
                  className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded"
                >
                  {amenity}
                </span>
              ))}
              {space.amenities.length > 3 && (
                <span className="text-gray-500 text-xs">
                  +{space.amenities.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}
        
        <div className="flex justify-between items-center">
          <div>
            {space.pricingRules && space.pricingRules.length > 0 && (
              <span className="text-lg font-bold text-green-600">
                ₹{space.pricingRules[0].rate}/hr
              </span>
            )}
          </div>
          <Link
            href={`/spaces/${space._id}`}
            className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}