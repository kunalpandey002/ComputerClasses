
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  GraduationCap,
  CheckCircle2,
  Sparkles,
  Code2,
  Database,
  Monitor,
  Clock3,
  Lightbulb,
  Target,
  Users,
  Laptop,
  Award,
  Compass,
  ClipboardCheck,
  BookMarked,
  RefreshCw,
} from "lucide-react";

import { Link } from "react-router-dom";
import api from "../../services/api";
import "../../styles/Home.css";

const getCourseIcon = (category = "") => {
  const value = category.toLowerCase();

  if (
    value.includes("programming") ||
    value.includes("development") ||
    value.includes("coding")
  ) {
    return Code2;
  }

  if (
    value.includes("accounting") ||
    value.includes("office") ||
    value.includes("database")
  ) {
    return Database;
  }

  return Monitor;
};

const formatDuration = (duration) => {
  if (!duration?.value) return "Duration not specified";

  const unit = duration.unit || "months";
  const label =
    duration.value === 1 ? unit.replace(/s$/, "") : unit;

  return `${duration.value} ${label}`;
};

const features = [
  {
    number: "01",
    icon: Laptop,
    title: "Practical Learning",
    description:
      "Focus on practical computer knowledge and hands-on learning instead of just theory.",
  },
  {
    number: "02",
    icon: Lightbulb,
    title: "Skill Development",
    description:
      "Build useful technical skills that help you grow academically and professionally.",
  },
  {
    number: "03",
    icon: Users,
    title: "Student Focused",
    description:
      "A supportive learning environment where students can learn at their own pace.",
  },
  {
    number: "04",
    icon: Target,
    title: "Career Oriented",
    description:
      "Learn with a purpose and develop confidence for future opportunities.",
  },
];

const learningSteps = [
  {
    number: "01",
    icon: Compass,
    title: "Explore Courses",
    description:
      "Discover the courses and choose a learning path that matches your interests.",
  },
  {
    number: "02",
    icon: ClipboardCheck,
    title: "Apply for Admission",
    description:
      "Submit your admission enquiry and take the first step towards learning.",
  },
  {
    number: "03",
    icon: BookMarked,
    title: "Start Learning",
    description:
      "Begin your learning journey and develop knowledge through practical education.",
  },
];

function Home() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const revealRootRef = useRef(null);

  const fetchCourses = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/courses/public");
      setCourses(response.data.courses || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load courses right now."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  // Observe all reveal elements, including dynamically loaded courses.
  useEffect(() => {
    const root = revealRootRef.current;
    if (!root) return;

    const elements = root.querySelectorAll(
      ".scroll-reveal:not(.is-visible)"
    );

    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) =>
        element.classList.add("is-visible")
      );
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -35px 0px",
      }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, [courses, loading]);

  return (
    <main className="home-page" ref={revealRootRef}>
      {/* HERO SECTION */}
      <section className="hero-section" id="home">
        <div className="hero-grain" />

        <div className="container hero-grid">
          <div className="hero-content scroll-reveal">
            <div className="eyebrow">
              <Sparkles size={14} />
              <span>LEARN SOMETHING THAT MOVES YOU FORWARD</span>
            </div>

            <div className="hero-heading-wrap">
              <span className="hero-index">
                01 / WELCOME TO COMPUTERCLASSES
              </span>

              <h1>
                Build Your Skills.
                <br />
                Shape Your <span>Future.</span>
              </h1>
            </div>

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

          <div className="hero-visual scroll-reveal reveal-right">
            <div className="hero-image-card">
              <div className="visual-topline">
                <span>YOUR LEARNING JOURNEY</span>
                <span className="visual-dot" />
              </div>

              <div className="learning-art">
                <div className="art-circle circle-one" />
                <div className="art-circle circle-two" />
                <div className="art-cross">+</div>

                <div className="art-side-label">
                  KNOWLEDGE · SKILLS · GROWTH
                </div>

                <div className="laptop-art">
                  <div className="laptop-screen">
                    <div className="screen-top">
                      <i />
                      <i />
                      <i />
                      <span>computerclasses / learn</span>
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
                  <BookOpen size={21} />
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
            <span className="hero-vertical-label">
              EST. FOR YOUR FUTURE
            </span>
          </div>
        </div>

        <div className="container hero-bottom">
          <span>EDUCATION WITH PURPOSE</span>
          <span className="hero-bottom-line" />
          <span>SKILLS FOR TOMORROW</span>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section className="intro-section" id="about">
        <div className="container intro-grid">
          <div className="intro-side scroll-reveal reveal-left">
            <span className="section-index">01 — ABOUT US</span>

            <div className="intro-mark">
              <GraduationCap size={48} strokeWidth={1.2} />
            </div>

            <span className="intro-side-caption">
              LEARNING WITH PURPOSE
            </span>
          </div>

          <div className="intro-content scroll-reveal">
            <span className="section-label">
              <span>01.</span> WHO WE ARE
            </span>

            <h2>
              Education that builds
              <br />
              more than <span>knowledge.</span>
            </h2>

            <p>
              At ComputerClasses, we believe that learning computer
              skills is an important step towards a better future.
              Our focus is on helping students understand technology,
              develop practical knowledge and build confidence.
            </p>

            <p>
              Whether you are beginning your computer education
              or looking to improve your existing skills, we aim
              to make your learning journey meaningful and useful.
            </p>

            <Link to="/about" className="text-link">
              Discover Our Institute <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* COURSES SECTION */}
      <section className="courses-section" id="courses">
        <div className="container">
          <div className="section-heading scroll-reveal">
            <div>
              <span className="section-label">
                <span>02.</span> LEARN SOMETHING NEW
              </span>

              <h2>
                Explore our <span>courses.</span>
              </h2>

              <p>
                Find the right course and take a step towards
                developing valuable computer skills.
              </p>
            </div>

            <Link to="/courses" className="text-link">
              View All Courses <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div className="home-course-grid">
              {[1, 2, 3].map((item) => (
                <div className="home-course-skeleton" key={item}>
                  <div />
                  <span />
                  <span />
                  <span />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="home-course-message">
              <p>{error}</p>

              <button
                type="button"
                className="home-retry-button"
                onClick={fetchCourses}
              >
                <RefreshCw size={16} />
                Try Again
              </button>
            </div>
          ) : courses.length === 0 ? (
            <div className="home-course-message">
              <BookOpen size={30} />
              <h3>Courses coming soon</h3>
              <p>
                Our course catalogue will be available here shortly.
              </p>

              <Link to="/courses" className="text-link">
                Visit Courses Page <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="course-grid">
              {courses.slice(0, 3).map((course, index) => {
                const Icon = getCourseIcon(course.category);

                return (
                  <article
                    className="course-card scroll-reveal"
                    key={course._id}
                    style={{
                      "--reveal-delay": `${index * 130}ms`,
                    }}
                  >
                    <div className="course-card-top">
                      <div className="course-icon">
                        <Icon size={24} />
                      </div>

                      <span>
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <span className="course-category">
                      {course.category || "COMPUTER EDUCATION"}
                    </span>

                    <h3>{course.name}</h3>

                    <p>
                      {course.description ||
                        "Develop practical knowledge and valuable skills with this course."}
                    </p>

                    <div className="course-card-bottom">
                      <span>
                        <Clock3 size={15} />
                        {formatDuration(course.duration)}
                      </span>

                      <Link
                        to="/admission"
                        aria-label={`Enquire about ${course.name}`}
                      >
                        <ArrowRight size={18} />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {!loading && !error && courses.length > 3 && (
            <div className="course-view-more scroll-reveal">
              <span>
                Showing {Math.min(courses.length, 3)} of {courses.length} courses
              </span>

              <Link to="/courses" className="text-link">
                Explore the complete catalogue
                <ArrowRight size={16} />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="features-section" id="features">
        <div className="container">
          <div className="features-heading scroll-reveal">
            <span className="section-label">
              <span>03.</span> THE COMPUTERCLASSES APPROACH
            </span>

            <h2>
              A better way to <span>learn.</span>
            </h2>

            <p>
              Learning should be clear, practical and focused
              on helping every student move forward.
            </p>
          </div>

          <div className="features-grid">
            {features.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <article
                  className="feature-card scroll-reveal"
                  key={feature.number}
                  style={{
                    "--reveal-delay": `${index * 120}ms`,
                  }}
                >
                  <div className="feature-number">
                    {feature.number}
                  </div>

                  <div className="feature-icon">
                    <Icon size={23} />
                  </div>

                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </article>
              );
            })}
          </div>

          <div className="features-more scroll-reveal">
            <Link to="/why-us" className="text-link">
              Learn Why Students Choose Us
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* LEARNING JOURNEY */}
      <section className="journey-section">
        <div className="container">
          <div className="section-heading journey-heading scroll-reveal">
            <div>
              <span className="section-label">
                <span>04.</span> YOUR NEXT STEP
              </span>

              <h2>
                Begin your learning <span>journey.</span>
              </h2>

              <p>
                Getting started is simple. Follow these steps
                and move closer to your learning goals.
              </p>
            </div>
          </div>

          <div className="journey-grid">
            {learningSteps.map((step, index) => {
              const Icon = step.icon;

              return (
                <article
                  className="journey-card scroll-reveal"
                  key={step.number}
                  style={{
                    "--reveal-delay": `${index * 130}ms`,
                  }}
                >
                  <div className="journey-card-top">
                    <span>{step.number}</span>
                    <Icon size={25} />
                  </div>

                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ADMISSION CTA */}
      <section className="admission-section" id="admission">
        <div className="container">
          <div className="admission-card scroll-reveal">
            <div className="admission-content">
              <span className="section-label">
                <span>05.</span> YOUR FUTURE STARTS HERE
              </span>

              <h2>
                Ready to take your
                <br />
                first <span>step?</span>
              </h2>

              <p>
                Explore our courses, find the right learning path
                and get started with ComputerClasses.
              </p>

              <div className="admission-actions">
                <Link to="/admission" className="admission-button">
                  Apply for Admission
                  <ArrowRight size={17} />
                </Link>

                <Link to="/contact" className="admission-secondary">
                  Contact Us <ArrowUpRight size={16} />
                </Link>
              </div>
            </div>

            <div className="admission-decoration">
              <div className="admission-decoration-circle">
                <Award size={75} strokeWidth={1} />
              </div>

              <span>LEARN · GROW · ACHIEVE</span>
              <strong>CC.</strong>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Home;
