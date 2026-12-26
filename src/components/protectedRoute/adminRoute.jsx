import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { API_URL } from "../../config";

const AdminRoute = () => {
  const [state, setState] = useState("checking");

  useEffect(() => {
    let active = true;
    fetch(`${API_URL}/api/admin/session`, { credentials: "include" })
      .then((response) => {
        if (active) setState(response.ok ? "ok" : "no");
      })
      .catch(() => {
        if (active) setState("no");
      });
    return () => {
      active = false;
    };
  }, []);

  if (state === "checking") return <div className="page-fallback">Checking admin access…</div>;
  return state === "ok" ? <Outlet /> : <Navigate to="/admin/login" replace />;
};

export default AdminRoute;
