
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Code2,
  Monitor,
  Database,
  Users,
  Award,
  Clock3,
  GraduationCap,
  CheckCircle2,
  Sparkles,
} 

from "lucide-react";

import Navbar from "../../components/navbar/Navbar";
import Footer from "../../components/navbar/Footer";
import "../../styles/Home.css";

const courses = [
  {
    icon: <Code2 />,
    category: "DEVELOPMENT",
    title: "Web Development",
    description: "Learn to build modern websites and interactive web applications.",
    duration: "3–6 Months",
  },
  {
    icon: <Database />,
    category: "PROGRAMMING",
    title: "Python Programming",
    description: "Develop programming skills through practical projects.",
    duration: "2–4 Months",
  },
  {
    icon: <Monitor />,
    category: "FOUNDATION",
    title: "Basic Computer",
    description: "Build confidence with computers, office tools and the internet.",
    duration: "2–3 Months",
  },
];

const features = [
  {
    icon: <Users />,
    title: "Personal Guidance",
    description: "Support and guidance to help every student progress.",
  },
  {
    icon: <BookOpen />,
    title: "Practical Learning",
    description: "Learn concepts through hands-on practice and projects.",
  },
  {
    icon: <Award />,
    title: "Skill Development",
    description: "Focus on building useful, career-oriented skills.",
  },
  {
    icon: <Clock3 />,
    title: "Flexible Learning",
    description: "A learning environment designed around student needs.",
  },
];

function Home() {
  return (
    <>
      <Navbar />

      <main>
        {/* HERO SECTION */}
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
                <a href="#courses" className="primary-button">
                  Explore Courses <ArrowRight size={17} />
                </a>

                <a href="#admission" className="secondary-button">
                  Apply for Admission <ArrowUpRight size={17} />
                </a>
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

        {/* INTRO SECTION */}
        <section className="intro-section" id="about">
          <div className="container intro-grid">
            <div className="section-label">
              <span>01</span>
              <span>ABOUT COMPUTERCLASSES</span>
            </div>

            <div className="intro-content">
              <h2>
                More than learning.
                <br />
                It's about <span>growing.</span>
              </h2>

              <p>
                ComputerClasses is focused on making computer education
                accessible, practical and meaningful. Our aim is to help
                learners build a strong foundation and develop skills
                they can use with confidence.
              </p>

              <a href="#features" className="text-link">
                Discover our approach <ArrowRight size={17} />
              </a>
            </div>
          </div>
        </section>

        {/* COURSES SECTION */}
        <section className="courses-section" id="courses">
          <div className="container">
            <div className="section-heading">
              <div>
                <div className="section-label">
                  <span>02</span>
                  <span>EXPLORE OUR PROGRAMS</span>
                </div>

                <h2>Learn skills that <span>matter.</span></h2>
                <p>
                  Find a learning path that matches your interests
                  and ambitions.
                </p>
              </div>

              <a href="#admission" className="text-link">
                Enquire about courses <ArrowUpRight size={17} />
              </a>
            </div>

            <div className="course-grid">
              {courses.map((course, index) => (
                <article className="course-card" key={course.title}>
                  <div className="course-card-top">
                    <div className="course-icon">{course.icon}</div>
                    <span>0{index + 1}</span>
                  </div>

                  <span className="course-category">{course.category}</span>
                  <h3>{course.title}</h3>
                  <p>{course.description}</p>

                  <div className="course-card-bottom">
                    <span><Clock3 size={15} /> {course.duration}</span>
                    <a href="#admission" aria-label={`Enquire about ${course.title}`}>
                      <ArrowUpRight size={19} />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* FEATURES SECTION */}
        <section className="features-section" id="features">
          <div className="container">
            <div className="features-heading">
              <div className="section-label">
                <span>03</span>
                <span>THE COMPUTERCLASSES APPROACH</span>
              </div>

              <h2>
                A better way to
                <br />
                <span>learn and grow.</span>
              </h2>
            </div>

            <div className="features-grid">
              {features.map((feature, index) => (
                <div className="feature-card" key={feature.title}>
                  <div className="feature-number">0{index + 1}</div>
                  <div className="feature-icon">{feature.icon}</div>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ADMISSION SECTION */}
        <section className="admission-section" id="admission">
          <div className="container">
            <div className="admission-card">
              <div className="admission-content">
                <div className="section-label">
                  <span>04</span>
                  <span>YOUR NEXT CHAPTER STARTS HERE</span>
                </div>

                <h2>
                  Ready to begin
                  <br />
                  your <span>journey?</span>
                </h2>

                <p>
                  Take the first step towards learning new skills.
                  Connect with ComputerClasses and explore your options.
                </p>

                <a href="mailto:admissions@computerclasses.com"
                  className="admission-button">
                  Enquire for Admission <ArrowRight size={17} />
                </a>
              </div>

              <div className="admission-decoration">
                <GraduationCap size={130} strokeWidth={0.8} />
                <span>LEARN</span>
                <span>GROW</span>
                <span>SUCCEED</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

export default Home;
