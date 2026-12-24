
import {
  GraduationCap,
  Mail,
  Phone,
  MapPin,
  ArrowUpRight,
} from "lucide-react";

import { Link } from "react-router-dom";
import "../../styles/Footer.css";

const exploreLinks = [
  { label: "Home", path: "/" },
  { label: "About Us", path: "/about" },
  { label: "Our Courses", path: "/courses" },
  { label: "Why Choose Us", path: "/why-us" },
  { label: "Contact", path: "/contact" },
  { label: "Admission", path: "/admission" },
];

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main container">
        {/* Brand Section */}
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            <span className="footer-logo-icon">
              <GraduationCap size={29} strokeWidth={1.6} />
            </span>

            <span className="footer-logo-text">
              <strong>ComputerClasses</strong>
              <small>LEARN · GROW · SUCCEED</small>
            </span>
          </Link>

          <p className="footer-description">
            Building knowledge, developing skills and preparing
            students for a brighter future through practical
            learning and quality education.
          </p>

          <div className="footer-brand-line" />

          <span className="footer-brand-caption">
            EDUCATION WITH PURPOSE
          </span>
        </div>

        {/* Explore Section */}
        <div className="footer-column">
          <h3>Explore</h3>

          <div className="footer-heading-line" />

          <div className="footer-links">
            {exploreLinks.map((item) => (
              <Link to={item.path} key={item.path}>
                <span>{item.label}</span>
                <ArrowUpRight size={14} />
              </Link>
            ))}
          </div>
        </div>

        {/* Contact Section */}
        <div className="footer-column footer-contact">
          <h3>Get in Touch</h3>

          <div className="footer-heading-line" />

          <div className="footer-contact-list">
            <div className="footer-contact-item">
              <span className="footer-contact-icon">
                <MapPin size={17} />
              </span>

              <div>
                <small>OUR LOCATION</small>
                <p>Jaunpur, Uttar Pradesh, India</p>
              </div>
            </div>

            {/* <a
              href="mailto:kunal3006b@gmail.com"
              className="footer-contact-item"
            >
              <span className="footer-contact-icon">
                <Mail size={17} />
              </span>

              <div>
                <small>EMAIL ADDRESS</small>
                <p>kunal3006b@gmail.com</p>
              </div>
            </a> */}

            {/* <a
              href="tel:8115026277"
              className="footer-contact-item"
            >
              <span className="footer-contact-icon">
                <Phone size={17} />
              </span>

              <div>
                <small>PHONE NUMBER</small>
                <p>8115026277</p>
              </div>
            </a> */}

            <a
              href="mailto:hrishikeshsingh@gmail.com"
              className="footer-contact-item"
            >
              <span className="footer-contact-icon">
                <Mail size={17} />
              </span>

              <div>
                <small>ADMISSION ENQUIRY</small>
                <p>hrishikeshsingh740@gmail.com</p>
              </div>
            </a>

            <a
              href="tel:9161687576"
              className="footer-contact-item"
            >
              <span className="footer-contact-icon">
                <Phone size={17} />
              </span>

              <div>
                <small>ENQUIRY NUMBER</small>
                <p>+91 9161687576</p>
              </div>
            </a>
          </div>
        </div>
      </div>

      {/* Footer Bottom */}
      <div className="footer-bottom-wrapper">
        <div className="footer-bottom container">
          <p>
            © {new Date().getFullYear()}{" "}
            <strong>ComputerClasses.</strong> website developed by Kunal & Hrishikesh , All rights reserved.
          </p>

          <span>
            Learn with purpose. Grow with confidence.
          </span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
