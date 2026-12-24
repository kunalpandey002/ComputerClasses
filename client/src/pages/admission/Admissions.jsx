import { ArrowRight, GraduationCap, Mail, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import "../../styles/PublicPages.css";

function Admission() {
  return (
    <main className="public-page">
      <section className="public-page-hero">
        <div className="container">
          <span className="public-eyebrow">05 · YOUR NEXT CHAPTER STARTS HERE</span>
          <h1>
            Ready to begin
            <br />
            your <span>journey?</span>
          </h1>
          <p>
            Take the first step towards learning new skills.
            Connect with ComputerClasses and explore your options.
          </p>
        </div>
      </section>

      <section className="public-content-section">
        <div className="container admission-page-grid">
          <div className="admission-page-icon">
            <GraduationCap size={100} strokeWidth={1} />
            <span>LEARN · GROW · SUCCEED</span>
          </div>

          <div className="admission-page-content">
            <span className="public-eyebrow">ADMISSIONS</span>
            <h2>Take your first step towards a brighter future.</h2>
            <p>
              Contact our team to learn more about available courses,
              admission requirements and the next steps.
            </p>

            <a
              href="mailto:admissions@computerclasses.com?subject=Admission%20Enquiry"
              className="public-primary-button"
            >
              Enquire for Admission <ArrowRight size={17} />
            </a>

            <div className="admission-contact-links">
              <a href="mailto:kunal3006b@gmail.com">
                <Mail size={17} /> Email Us
              </a>
              <a href="tel:8115026277">
                <Phone size={17} /> Call Us
              </a>
            </div>

            <p className="admission-note">
              You can also visit our <Link to="/courses">Courses page</Link>
              {" "}to explore available learning programs.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Admission;