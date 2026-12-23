
import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";

import {
  GraduationCap,
  LayoutDashboard,
  Users,
  UserRound,
  BookOpen,
  Layers,
  CalendarCheck,
  Wallet,
  FileText,
  Award,
  Bell,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import "../styles/AdminLayout.css";

const menuItems = [
  {
    name: "Overview",
    icon: LayoutDashboard,
    path: "/admin/dashboard",
    active: true,
  },
  {
    name: "Students",
    icon: Users,
    path: "/admin/students",
  },
  {
    name: "Teachers",
    icon: UserRound,
  },
  {
    name: "Courses",
    icon: BookOpen,
    path: "/admin/courses",
  },
  {
    name: "Batches",
    icon: Layers,
    path: "/admin/batches",
  },
  {
    name: "Admissions",
    icon: GraduationCap,
    path: "/admin/admissions",
  },
  {
    name: "Attendance",
    icon: CalendarCheck,
  },
  {
    name: "Fees & Payments",
    icon: Wallet,
  },
  {
    name: "Examinations",
    icon: FileText,
  },
  {
    name: "Results & Certificates",
    icon: Award,
  },
  {
    name: "Notices",
    icon: Bell,
  },
  {
    name: "Reports & Analytics",
    icon: BarChart3,
  },
];

function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const initials = (user?.name || "Admin")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="admin-layout">

      {sidebarOpen && (
        <button
          className="admin-sidebar-overlay"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`admin-sidebar ${
          sidebarOpen ? "sidebar-open" : ""
        }`}
      >
        <div className="admin-sidebar-brand">

          <div className="admin-brand-icon">
            <GraduationCap size={23} />
          </div>

          <div>
            <h2>ComputerClasses</h2>
            <span>INSTITUTE MANAGEMENT</span>
          </div>

          <button
            className="admin-mobile-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="admin-menu-label">
          MAIN MENU
        </div>

        <nav className="admin-navigation">

          {menuItems.map((item) => {
            const Icon = item.icon;

            return item.path ? (
              <NavLink
                key={item.path}
                to={item.path}
                end
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `admin-nav-link ${
                    isActive ? "active" : ""
                  }`
                }
              >
                <Icon size={18} />

                <span>{item.name}</span>

                {item.active && (
                  <ChevronRight size={15} />
                )}
              </NavLink>
            ) : (
              <div
                className="admin-nav-link disabled"
                key={item.name}
              >
                <Icon size={18} />

                <span>{item.name}</span>

                <span className="admin-coming-soon">
                  Soon
                </span>
              </div>
            );
          })}

        </nav>

        <div className="admin-sidebar-bottom">

          <div className="admin-menu-label">
            PREFERENCES
          </div>

          <div className="admin-nav-link disabled">
            <Settings size={18} />
            <span>Settings</span>
            <span className="admin-coming-soon">
              Soon
            </span>
          </div>

          <button
            className="admin-logout"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>

        </div>
      </aside>

      <div className="admin-main">

        <header className="admin-topbar">

          <div className="admin-topbar-left">

            <button
              className="admin-menu-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={21} />
            </button>

            <div>
              <span className="admin-topbar-caption">
                ADMINISTRATION
              </span>

              <h3>Admin Panel</h3>
            </div>

          </div>

          <div className="admin-topbar-profile">

            <div className="admin-profile-info">
              <strong>
                {user?.name || "Administrator"}
              </strong>

              <span>Administrator</span>
            </div>

            <div className="admin-avatar">
              {initials}
            </div>

          </div>

        </header>

        <main className="admin-content">
          <Outlet />
        </main>

        <footer className="admin-footer">
          © {new Date().getFullYear()} ComputerClasses.
          All rights reserved.
        </footer>

      </div>
    </div>
  );
}

export default AdminLayout;
