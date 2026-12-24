import { useState } from "react";
import { Menu, X, GraduationCap, ArrowUpRight } from "lucide-react";
import { NavLink, Link } from "react-router-dom";
import "../../styles/Navbar.css";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  const navItems = [
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
    { name: "Courses", path: "/courses" },
    { name: "Why Us", path: "/why-us" },
    { name: "Contact", path: "/contact" },
  ];

  return (
    <header className="site-header">
      <nav className="navbar container">
        <Link to="/" className="brand" onClick={closeMenu}>
          <span className="brand-icon">
            <GraduationCap size={25} strokeWidth={1.7} />
          </span>

          <span>
            <strong>ComputerClasses</strong>
            <small>LEARN · GROW · SUCCEED</small>
          </span>
        </Link>

        <button
          type="button"
          className="mobile-menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <div className={`nav-links ${menuOpen ? "nav-open" : ""}`}>
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              onClick={closeMenu}
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              {item.name}
            </NavLink>
          ))}

          <Link to="/login" className="nav-login" onClick={closeMenu}>
            Login
          </Link>

          <Link to="/admission" className="nav-join" onClick={closeMenu}>
            Join Now <ArrowUpRight size={16} />
          </Link>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;