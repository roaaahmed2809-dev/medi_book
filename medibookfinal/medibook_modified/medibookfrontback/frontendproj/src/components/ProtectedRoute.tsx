import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

export const ProtectedRoute: React.FC<{ children: React.ReactElement, requiredRole?: string }> = ({ children, requiredRole }) => {
  const { user, isAuthenticated, loading, refreshUser } = useAuth() as any;
  const [checking, setChecking] = useState(true);

  useEffect(()=>{
    let mounted = true;
    const check = async ()=>{
      try{
        await refreshUser();
      }catch(e){ /* ignore */ }
      if(mounted) setChecking(false);
    };
    check();
    return ()=> { mounted = false; };
  }, []);

  if (checking || loading) return <div>Checking authentication...</div>;
  if (!isAuthenticated) return <Navigate to='/' replace />;
  if (requiredRole && user?.role !== requiredRole) return <Navigate to='/' replace />;
  return children;
};

export default ProtectedRoute;
