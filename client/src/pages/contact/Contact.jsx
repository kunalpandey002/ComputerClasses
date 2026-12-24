import { Mail, Phone, MapPin } from "lucide-react";
import "../../styles/PublicPages.css";

function Contact() {
  return (
    <main className="public-page">
      <section className="public-page-hero">
        <div className="container">
          <span className="public-eyebrow">04 · GET IN TOUCH</span>
          <h1>
            Let's start a <span>conversation.</span>
          </h1>
          <p>
            Have a question about our courses or admissions?
            Get in touch with ComputerClasses.
          </p>
        </div>
      </section>

      <section className="public-content-section">
        <div className="container">
          <div className="public-section-heading">
            <span className="public-eyebrow">CONTACT INFORMATION</span>
            <h2>We would love to hear from you.</h2>
          </div>

          <div className="public-card-grid">
            <article className="public-info-card">
              <MapPin size={28} />
              <h3>Our Location</h3>
              <p>Jaunpur, Uttar Pradesh, India</p>
            </article>

            <article className="public-info-card">
              <Mail size={28} />
              <h3>Email Us</h3>
              <p>
                <a href="mailto:kunal3006b@gmail.com">
                  kunal3006b@gmail.com
                </a>
              </p>
              <p>
                <a href="mailto:hrishikeshsingh@gmail.com">
                  hrishikeshsingh@gmail.com
                </a>
              </p>
            </article>

            <article className="public-info-card">
              <Phone size={28} />
              <h3>Call Us</h3>
              <p><a href="tel:8115026277">8115026277</a></p>
              <p><a href="tel:9161687576">9161687576</a></p>
            </article>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Contact;