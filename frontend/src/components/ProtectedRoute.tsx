import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
  allowedRoles?: string[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
  const { user, loading, hasRole } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-500 border-t-transparent"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !hasRole(allowedRoles)) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-50">
        <div className="text-center p-8 glass max-w-md rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800">
          <div className="text-brand-500 text-6xl mb-4 font-bold">403</div>
          <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-6">
            Your current security profile role ({user.role}) does not have permission to view this supply chain operations area.
          </p>
          <a
            href="/dashboard"
            className="inline-block px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-lg transition-all shadow-md font-medium"
          >
            Return to Dashboard
          </a>
        </div>
      </div>
    );
  }

  return <Outlet />;
};
