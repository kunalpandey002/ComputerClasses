
import { GraduationCap, Mail, Phone, MapPin } from "lucide-react";
import "../../styles/Footer.css";

function Footer() {
  return (
    <footer className="site-footer" id="contact">
      <div className="container footer-grid">
        <div className="footer-brand">
          <div className="footer-logo">
            <GraduationCap size={25} />
            <span>ComputerClasses</span>
          </div>

          <p>
            Building knowledge, developing skills and preparing
            students for a brighter future.
          </p>
        </div>

        <div className="footer-column">
          <h3>Explore</h3>
          <a href="#home">Home</a>
          <a href="#about">About Us</a>
          <a href="#courses">Our Courses</a>
          <a href="#features">Why Choose Us</a>
        </div>

        <div className="footer-column">
          <h3>Contact Us</h3>
          <p><MapPin size={16} /> Jaunpur, Uttar Pradesh, India</p>
          <p><Mail size={16} /> kunal3006b@gmail.com</p>
          <p><Phone size={16} /> 8115026277</p>
          <p><Mail size={16} /> hrishikeshsingh@gmail.com</p>
          < p><Phone size={16} />9161687576</p>
        </div>
      </div>

      <div className="footer-bottom container">
        <span>© {new Date().getFullYear()} ComputerClasses. All rights reserved.</span>
        <span>Learn with purpose. Grow with confidence.</span>
      </div>
    </footer>
  );
}

export default Footer;
