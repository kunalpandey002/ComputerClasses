
import { useState } from "react";
import { Menu, X, GraduationCap, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import "../../styles/Navbar.css";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">
      <nav className="navbar container">
        <a href="#home" className="brand" onClick={closeMenu}>
          <span className="brand-icon">
            <GraduationCap size={25} strokeWidth={1.7} />
          </span>
          <span>
            <strong>ComputerClasses</strong>
            <small>LEARN · GROW · SUCCEED</small>
          </span>
        </a>

        <button
          className="mobile-menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <div className={`nav-links ${menuOpen ? "nav-open" : ""}`}>
          <a href="#home" onClick={closeMenu}>Home</a>
          <a href="#about" onClick={closeMenu}>About</a>
          <a href="#courses" onClick={closeMenu}>Courses</a>
          <a href="#features" onClick={closeMenu}>Why Us</a>
          <a href="#contact" onClick={closeMenu}>Contact</a>

          <Link to="/login" className="nav-login" onClick={closeMenu}>
            Login
          </Link>

          <a
            href="#admission"
            className="nav-join"
            onClick={closeMenu}
          >
            Join Now <ArrowUpRight size={16} />
          </a>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
