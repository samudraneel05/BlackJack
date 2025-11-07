import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { isSupabaseEnabled } from '../lib/supabase';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  adminOnly?: boolean;
}

export default function ProtectedRoute({ children, adminOnly = false }: ProtectedRouteProps) {
  const { walletAddress, hasActiveSubscription, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-cyan-500 animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Loading...</p>
        </div>
      </div>
    );
  }

  // If Supabase is disabled, allow access with just wallet connection (dev mode)
  if (!isSupabaseEnabled) {
    // For development without Supabase, allow direct access
    // In production, you'd want stricter checks
    return <>{children}</>;
  }

  // If Supabase is enabled, check subscription
  if (!hasActiveSubscription && !walletAddress) {
    return <Navigate to="/payment" replace />;
  }

  return <>{children}</>;
}
