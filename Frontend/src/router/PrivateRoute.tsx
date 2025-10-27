// src/router/PrivateRoute.tsx
import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import type { Role } from "../types/auth";
import type { JSX } from "react";

interface PrivateRouteProps {
  element: JSX.Element;
  roles?: Role[];
}

export function PrivateRoute({ element, roles }: PrivateRouteProps) {
  const { isAuthenticated, hasRole } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/" replace />; // volta pro login se não estiver logado
  }

  if (roles && !hasRole(roles)) {
    return <Navigate to="/unauthorized" replace />; // bloqueia acesso se não tiver permissão
  }

  return element;
}
