import { Navigate } from "react-router-dom";

function ProtectedRoute({ children, allowedRoles }) {
  const isLoggedIn = localStorage.getItem("isLoggedIn");
  const userRole = localStorage.getItem("role");

  if (isLoggedIn !== "true") {
    return <Navigate to="/" replace />;
  }

  if (!userRole) {
    return <Navigate to="/dashboard" replace />;
  }

  if (
    allowedRoles &&
    !allowedRoles.includes(userRole.toUpperCase())
  ) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default ProtectedRoute;