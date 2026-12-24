import { ArrowRight, BookOpen, Target, GraduationCap } from "lucide-react";
import { Link } from "react-router-dom";
import "../../styles/PublicPages.css";

function About() {
  return (
    <main className="public-page">
      <section className="public-page-hero">
        <div className="container">
          <span className="public-eyebrow">01 · ABOUT COMPUTERCLASSES</span>
          <h1>
            More than learning.
            <br />
            It's about <span>growing.</span>
          </h1>
          <p>
            ComputerClasses is focused on making computer education
            accessible, practical and meaningful.
          </p>
        </div>
      </section>

      <section className="public-content-section">
        <div className="container public-two-column">
          <div>
            <span className="public-eyebrow">WHO WE ARE</span>
            <h2>Building knowledge for a better tomorrow.</h2>
          </div>

          <div>
            <p>
              Our aim is to help learners build a strong foundation and
              develop skills they can use with confidence. We believe
              learning should be practical, understandable and useful
              beyond the classroom.
            </p>

            <p>
              Through structured learning and guidance, we want students
              to explore technology, improve their abilities and move
              towards their goals.
            </p>

            <Link to="/courses" className="public-text-link">
              Explore our courses <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      <section className="public-values-section">
        <div className="container">
          <div className="public-section-heading">
            <span className="public-eyebrow">OUR PURPOSE</span>
            <h2>What drives us.</h2>
          </div>

          <div className="public-card-grid">
            <article className="public-info-card">
              <BookOpen size={28} />
              <h3>Accessible Learning</h3>
              <p>
                Making computer education easier to understand and
                accessible to learners.
              </p>
            </article>

            <article className="public-info-card">
              <Target size={28} />
              <h3>Practical Skills</h3>
              <p>
                Helping students focus on useful knowledge and
                practical computer skills.
              </p>
            </article>

            <article className="public-info-card">
              <GraduationCap size={28} />
              <h3>Student Growth</h3>
              <p>
                Supporting learners as they develop confidence and
                work towards their goals.
              </p>
            </article>
          </div>
        </div>
      </section>
    </main>
  );
}

export default About;