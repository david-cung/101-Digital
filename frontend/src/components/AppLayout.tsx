import { FileText, LogOut, Plus } from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";

export function AppLayout() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <NavLink to="/" className="brand" aria-label="SimpleInvoice home">
          <span className="brand-mark">
            <FileText size={20} aria-hidden="true" />
          </span>
          <span>SimpleInvoice</span>
        </NavLink>
        <div className="topbar-actions">
          <span className="user-chip">{user?.fullname}</span>
          <button
            className="icon-text-button"
            type="button"
            onClick={() => navigate("/invoices/new")}
            title="Create invoice"
          >
            <Plus size={18} aria-hidden="true" />
            <span>Create</span>
          </button>
          <button
            className="icon-button"
            type="button"
            onClick={handleLogout}
            title="Log out"
            aria-label="Log out"
          >
            <LogOut size={18} aria-hidden="true" />
          </button>
        </div>
      </header>
      <main className="main-surface">
        <Outlet />
      </main>
    </div>
  );
}
