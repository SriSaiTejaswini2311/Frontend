'use client';

import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

const Navigation = () => {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <nav className="bg-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          <Link href="/" className="text-xl font-bold text-blue-600">
            Fanpit Spaces
          </Link>
          
          <div className="flex items-center space-x-4">
            {user ? (
              <>
                <Link href="/spaces" className="text-gray-700 hover:text-blue-600">
                  Spaces
                </Link>
                <Link href="/reservations" className="text-gray-700 hover:text-blue-600">
                  My Reservations
                </Link>
                
                {/* Show dashboard link only for brand owners */}
                {user.role === 'brand_owner' && (
                  <Link href="/dashboard" className="text-gray-700 hover:text-blue-600">
                    Dashboard
                  </Link>
                )}
                
                {/* Show staff dashboard link only for staff */}
                {user.role === 'staff' && (
                  <Link href="/staff" className="text-gray-700 hover:text-blue-600">
                    Staff Dashboard
                  </Link>
                )}
                
                <span className="text-gray-700">Hello, {user.name}</span>
                <button
                  onClick={handleLogout}
                  className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/spaces" className="text-gray-700 hover:text-blue-600">
                  Browse Spaces
                </Link>
                <Link href="/login" className="text-gray-700 hover:text-blue-600">
                  Login
                </Link>
                <Link
                  href="/register"
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;