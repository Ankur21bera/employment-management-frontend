
import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

const ProtectedRoute = () => {
  const { isAuthenticated, token } = useSelector(
    (state) => state.employee
  );

  // Employee login nahi hai ya token nahi hai
  if (!isAuthenticated || !token) {
    return <Navigate to="/login" replace />;
  }

  // Employee authenticated hai
  return <Outlet />;
};

export default ProtectedRoute;
