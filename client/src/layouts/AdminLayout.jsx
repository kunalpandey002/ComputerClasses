
import { useEffect, useState } from "react";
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
  path: "/admin/attendance",
},
 {
  name: "Fees & Payments",
  icon: Wallet,
  path: "/admin/fees",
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

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  useEffect(() => {
    if (!sidebarOpen) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        closeSidebar();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [sidebarOpen]);

  const handleLogout = () => {
    closeSidebar();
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
      {/* Sidebar background overlay */}
      <button
        className={`admin-sidebar-overlay ${
          sidebarOpen ? "overlay-visible" : ""
        }`}
        aria-label="Close navigation menu"
        tabIndex={sidebarOpen ? 0 : -1}
        onClick={closeSidebar}
      />

      {/* Top opening navigation panel */}
      <aside
        className={`admin-sidebar ${
          sidebarOpen ? "sidebar-open" : ""
        }`}
        aria-hidden={!sidebarOpen}
        aria-label="Admin navigation"
      >
        <div className="admin-sidebar-brand">
          <div className="admin-brand-icon">
            <GraduationCap size={25} />
          </div>

          <div className="admin-brand-text">
            <h2>ComputerClasses</h2>
            <span>INSTITUTE MANAGEMENT</span>
          </div>

          <div className="admin-brand-tag">
            ADMIN PANEL
          </div>

          <button
            className="admin-mobile-close"
            onClick={closeSidebar}
            aria-label="Close menu"
            tabIndex={sidebarOpen ? 0 : -1}
          >
            <X size={20} />
          </button>
        </div>

        <div className="admin-sidebar-content">
          <div className="admin-menu-heading">
            <span className="admin-menu-label">MAIN MENU</span>
            <span className="admin-menu-count">
              {menuItems.length} MODULES
            </span>
          </div>

          <nav className="admin-navigation">
            {menuItems.map((item, index) => {
              const Icon = item.icon;

              return item.path ? (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end
                  tabIndex={sidebarOpen ? 0 : -1}
                  onClick={closeSidebar}
                  style={{
                    "--menu-delay": `${index * 45}ms`,
                  }}
                  className={({ isActive }) =>
                    `admin-nav-link ${
                      isActive ? "active" : ""
                    }`
                  }
                >
                  <span className="admin-nav-icon">
                    <Icon size={19} />
                  </span>

                  <span className="admin-nav-name">
                    {item.name}
                  </span>

                  <ChevronRight
                    className="admin-nav-arrow"
                    size={16}
                  />
                </NavLink>
              ) : (
                <div
                  className="admin-nav-link disabled"
                  key={item.name}
                  style={{
                    "--menu-delay": `${index * 45}ms`,
                  }}
                >
                  <span className="admin-nav-icon">
                    <Icon size={19} />
                  </span>

                  <span className="admin-nav-name">
                    {item.name}
                  </span>

                  <span className="admin-coming-soon">
                    Soon
                  </span>
                </div>
              );
            })}
          </nav>

          <div className="admin-sidebar-bottom">
            <div className="admin-menu-heading">
              <span className="admin-menu-label">
                PREFERENCES
              </span>
            </div>

            <div className="admin-nav-link disabled">
              <span className="admin-nav-icon">
                <Settings size={19} />
              </span>

              <span className="admin-nav-name">Settings</span>

              <span className="admin-coming-soon">Soon</span>
            </div>

            <button
              className="admin-logout"
              onClick={handleLogout}
              tabIndex={sidebarOpen ? 0 : -1}
            >
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          </div>
        </div>

        <div className="admin-sidebar-footer">
          <span>COMPUTERCLASSES</span>
          <span>Learning • Growth • Excellence</span>
        </div>
      </aside>

      {/* Main admin area */}
      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              className={`admin-menu-toggle ${
                sidebarOpen ? "menu-toggle-active" : ""
              }`}
              onClick={() => setSidebarOpen((previous) => !previous)}
              aria-label={sidebarOpen ? "Close menu" : "Open menu"}
              aria-expanded={sidebarOpen}
              aria-controls="admin-navigation"
            >
              {sidebarOpen ? (
                <X size={21} />
              ) : (
                <Menu size={21} />
              )}
            </button>

            <div className="admin-heading">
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
          © {new Date().getFullYear()} ComputerClasses. website developed by Kunal & Hrishikesh
          All rights reserved.
        </footer>
      </div>
    </div>
  );
}

export default AdminLayout;
