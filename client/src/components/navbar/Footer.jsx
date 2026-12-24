import { GraduationCap, Mail, Phone, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import "../../styles/Footer.css";

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            <GraduationCap size={25} />
            <span>ComputerClasses</span>
          </Link>

          <p>
            Building knowledge, developing skills and preparing
            students for a brighter future.
          </p>
        </div>

        <div className="footer-column">
          <h3>Explore</h3>
          <Link to="/">Home</Link>
          <Link to="/about">About Us</Link>
          <Link to="/courses">Our Courses</Link>
          <Link to="/why-us">Why Choose Us</Link>
          <Link to="/contact">Contact</Link>
          <Link to="/admission">Admission</Link>
        </div>

        <div className="footer-column">
          <h3>Contact Us</h3>

          <p>
            <MapPin size={16} />
            Jaunpur, Uttar Pradesh, India
          </p>

          <p>
            <Mail size={16} />
            <a href="mailto:kunal3006b@gmail.com">
              kunal3006b@gmail.com
            </a>
          </p>

          <p>
            <Phone size={16} />
            <a href="tel:8115026277">8115026277</a>
          </p>

          <p>
            <Mail size={16} />
            <a href="mailto:hrishikeshsingh@gmail.com">
              hrishikeshsingh@gmail.com
            </a>
          </p>

          <p>
            <Phone size={16} />
            <a href="tel:9161687576">9161687576</a>
          </p>
        </div>
      </div>

      <div className="footer-bottom container">
        <span>
          © {new Date().getFullYear()} ComputerClasses. All rights reserved.
        </span>
        <span>Learn with purpose. Grow with confidence.</span>
      </div>
    </footer>
  );
}

export default Footer;