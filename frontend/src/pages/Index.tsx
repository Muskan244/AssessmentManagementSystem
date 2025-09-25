import { useState, useEffect } from 'react';
import { AuthForm } from '@/components/auth/AuthForm';
import { Dashboard } from '@/components/dashboard/Dashboard';
import { apiService } from '@/lib/api';

import type { User } from '@/lib/api';

const Index = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user is already authenticated
    const token = apiService.getAuthToken();
    
    if (token) {
      // Set a timeout to prevent infinite loading
      const timeoutId = setTimeout(() => {
        console.log('Request timed out, clearing token and showing login');
        apiService.removeAuthToken();
        setUser(null);
        setIsLoading(false);
      }, 5000); // 5 second timeout
      
      // Fetch the real user data from the backend
      apiService.getCurrentUser()
        .then((userData) => {
          console.log('User data fetched successfully:', userData);
          setUser(userData);
        })
        .catch((error) => {
          console.error('Failed to fetch user data:', error);
          // If we can't fetch user data, remove the token and show login
          apiService.removeAuthToken();
          setUser(null);
        })
        .finally(() => {
          clearTimeout(timeoutId);
          console.log('Setting loading to false');
          setIsLoading(false);
        });
    } else {
      console.log('No token found, setting loading to false');
      setIsLoading(false);
    }
  }, []);

  const handleAuthSuccess = (userData: User) => {
    setUser(userData);
  };

  const handleLogout = () => {
    apiService.removeAuthToken();
    setUser(null);
  };

  const clearTokenAndReload = () => {
    localStorage.removeItem('authToken');
    window.location.reload();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-hero flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-white/80">Loading...</p>
          <button 
            onClick={clearTokenAndReload}
            className="px-4 py-2 bg-white/20 text-white rounded hover:bg-white/30 transition-colors"
          >
            Clear Token & Reload
          </button>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthForm onAuthSuccess={handleAuthSuccess} />;
  }

  return <Dashboard user={user} onLogout={handleLogout} />;
};

export default Index;
