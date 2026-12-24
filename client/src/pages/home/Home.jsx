import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  GraduationCap,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

import { Link } from "react-router-dom";
import "../../styles/Home.css";

function Home() {
  return (
    <main>
      <section className="hero-section" id="home">
        <div className="container hero-grid">
          <div className="hero-content">
            <div className="eyebrow">
              <Sparkles size={14} />
              LEARN SOMETHING THAT MOVES YOU FORWARD
            </div>

            <h1>
              Build Your Skills.
              <br />
              Shape Your <span>Future.</span>
            </h1>

            <p className="hero-description">
              Discover practical computer education, develop
              real-world skills and take your first step towards
              a brighter future with ComputerClasses.
            </p>

            <div className="hero-actions">
              <Link to="/courses" className="primary-button">
                Explore Courses <ArrowRight size={17} />
              </Link>

              <Link to="/admission" className="secondary-button">
                Apply for Admission <ArrowUpRight size={17} />
              </Link>
            </div>

            <div className="hero-note">
              <CheckCircle2 size={16} />
              Learn at your pace. Grow with confidence.
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-image-card">
              <div className="visual-topline">
                <span>YOUR LEARNING JOURNEY</span>
                <span className="visual-dot" />
              </div>

              <div className="learning-art">
                <div className="art-circle circle-one" />
                <div className="art-circle circle-two" />

                <div className="laptop-art">
                  <div className="laptop-screen">
                    <div className="screen-top">
                      <i />
                      <i />
                      <i />
                    </div>

                    <div className="screen-code">
                      <span className="code-line long" />
                      <span className="code-line short" />
                      <span className="code-line medium" />
                      <span className="code-line long" />
                      <span className="code-line tiny" />
                    </div>
                  </div>

                  <div className="laptop-base" />
                </div>

                <div className="floating-card floating-book">
                  <BookOpen size={22} />
                  <span>Keep learning</span>
                </div>

                <div className="floating-card floating-cap">
                  <GraduationCap size={25} />
                </div>
              </div>

              <div className="visual-caption">
                <div>
                  <strong>Knowledge today.</strong>
                  <span>Opportunities tomorrow.</span>
                </div>
                <ArrowUpRight size={22} />
              </div>
            </div>

            <div className="hero-decoration">CC.</div>
          </div>
        </div>

        <div className="container hero-bottom">
          <span>EDUCATION WITH PURPOSE</span>
          <span className="hero-bottom-line" />
          <span>SKILLS FOR TOMORROW</span>
        </div>
      </section>
    </main>
  );
}

export default Home;