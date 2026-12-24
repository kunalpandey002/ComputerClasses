
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Code2,
  Database,
  Monitor,
  Clock3,
  ArrowRight,
  BookOpen,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Link } from "react-router-dom";

import api from "../../services/api";
import "../../styles/PublicPages.css";

const getCourseIcon = (category = "") => {
  const value = category.toLowerCase();

  if (
    value.includes("programming") ||
    value.includes("development")
  ) {
    return Code2;
  }

  if (
    value.includes("accounting") ||
    value.includes("office")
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

function Courses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const trackRef = useRef(null);
  const autoScrollPaused = useRef(false);
  const resumeTimer = useRef(null);

  // Fetch active public courses
  const fetchCourses = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/courses/public");

      setCourses(response.data.courses || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load courses. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  // Pause automatic scrolling temporarily after user interaction
  const pauseAutoScroll = useCallback((duration = 3000) => {
    autoScrollPaused.current = true;

    clearTimeout(resumeTimer.current);

    resumeTimer.current = setTimeout(() => {
      autoScrollPaused.current = false;
    }, duration);
  }, []);

  // Find the card nearest to the centre of the carousel
  const getNearestCardIndex = useCallback(() => {
    const track = trackRef.current;

    if (!track) return 0;

    const cards = Array.from(track.children);

    if (!cards.length) return 0;

    const trackCenter =
      track.getBoundingClientRect().left + track.clientWidth / 2;

    let nearestIndex = 0;
    let nearestDistance = Infinity;

    cards.forEach((card, index) => {
      const rect = card.getBoundingClientRect();
      const cardCenter = rect.left + rect.width / 2;
      const distance = Math.abs(trackCenter - cardCenter);

      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    });

    return nearestIndex;
  }, []);

  // Scroll a particular card into the centre
  const scrollToCard = useCallback((index) => {
    const track = trackRef.current;

    if (!track) return;

    const cards = Array.from(track.children);
    const card = cards[index];

    if (!card) return;

    const targetLeft =
      card.offsetLeft -
      (track.clientWidth - card.offsetWidth) / 2;

    track.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: "smooth",
    });
  }, []);

  // Previous / Next buttons
  const scrollCourses = (direction) => {
    if (!trackRef.current || courses.length <= 1) return;

    pauseAutoScroll();

    const currentIndex = getNearestCardIndex();

    const nextIndex = Math.max(
      0,
      Math.min(courses.length - 1, currentIndex + direction)
    );

    scrollToCard(nextIndex);
  };

  // Fade cards when they enter or leave the carousel viewport
  useEffect(() => {
    const track = trackRef.current;

    if (loading || !track || !courses.length) return;

    const cards = track.querySelectorAll(".course-card-reveal");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle(
            "course-card-visible",
            entry.isIntersecting
          );
        });
      },
      {
        root: track,
        threshold: 0.15,
      }
    );

    cards.forEach((card) => observer.observe(card));

    return () => observer.disconnect();
  }, [loading, courses]);

  // Automatic slow scrolling
  useEffect(() => {
    if (loading || courses.length <= 1 || !trackRef.current) {
      return;
    }

    const interval = setInterval(() => {
      if (autoScrollPaused.current) return;

      const currentIndex = getNearestCardIndex();

      const nextIndex =
        currentIndex >= courses.length - 1
          ? 0
          : currentIndex + 1;

      scrollToCard(nextIndex);
    }, 4500);

    return () => clearInterval(interval);
  }, [
    loading,
    courses,
    getNearestCardIndex,
    scrollToCard,
  ]);

  // Clean up timer when leaving the page
  useEffect(() => {
    return () => {
      clearTimeout(resumeTimer.current);
    };
  }, []);

  return (
    <main className="public-page">

      {/* PAGE HERO */}
      <section className="public-page-hero">
        <div className="container">
          <span className="public-eyebrow">
            02 · EXPLORE OUR PROGRAMS
          </span>

          <h1>
            Learn skills that <span>matter.</span>
          </h1>

          <p>
            Find a learning path that matches your interests and ambitions.
          </p>
        </div>
      </section>

      {/* COURSES SECTION */}
      <section className="public-content-section public-courses-section">
        <div className="container">

          {loading ? (
            <div className="public-course-track public-course-loading">
              {[1, 2, 3].map((item) => (
                <div className="public-info-card" key={item}>
                  <div className="public-course-top">
                    <BookOpen size={28} />
                  </div>

                  <div className="public-course-skeleton" />
                  <div className="public-course-skeleton" />
                  <div className="public-course-skeleton short" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="public-empty-state">
              <p>{error}</p>

              <button
                type="button"
                className="public-primary-button"
                onClick={fetchCourses}
              >
                <RefreshCw size={17} />
                Try Again
              </button>
            </div>
          ) : courses.length === 0 ? (
            <div className="public-empty-state">
              <BookOpen size={32} />

              <h2>Courses coming soon</h2>

              <p>
                Our new courses will be available here shortly.
              </p>
            </div>
          ) : (
            <>
              {/* CAROUSEL HEADER */}
              <div className="public-course-controls">
                <div>
                  <span className="public-eyebrow">
                    OUR PROGRAMS
                  </span>

                  <h2>Explore our courses</h2>
                </div>

                <div className="public-course-arrows">
                  <button
                    type="button"
                    onClick={() => scrollCourses(-1)}
                    disabled={courses.length <= 1}
                    aria-label="Previous course"
                  >
                    <ChevronLeft size={21} />
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollCourses(1)}
                    disabled={courses.length <= 1}
                    aria-label="Next course"
                  >
                    <ChevronRight size={21} />
                  </button>
                </div>
              </div>

              {/* COURSE CAROUSEL */}
              <div
                className="public-course-track"
                ref={trackRef}
                onMouseEnter={() => {
                  autoScrollPaused.current = true;
                  clearTimeout(resumeTimer.current);
                }}
                onMouseLeave={() => {
                  autoScrollPaused.current = false;
                  clearTimeout(resumeTimer.current);
                }}
                onTouchStart={() => {
                  autoScrollPaused.current = true;
                  clearTimeout(resumeTimer.current);
                }}
                onTouchEnd={() => pauseAutoScroll(3000)}
                onWheel={() => pauseAutoScroll(3000)}
                onPointerDown={() => pauseAutoScroll(3000)}
              >
                {courses.map((course, index) => {
                  const Icon = getCourseIcon(course.category);

                  return (
                    <article
                      className="public-info-card public-course-card course-card-reveal"
                      key={course._id}
                    >
                      <div className="public-course-top">
                        <Icon size={28} />

                        <span>
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>

                      <span className="public-eyebrow">
                        {course.category}
                      </span>

                      <h3>{course.name}</h3>

                      <p>
                        {course.description ||
                          "Build practical knowledge and develop valuable skills with this course."}
                      </p>

                      <div className="public-course-bottom">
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

              <p className="public-course-hint">
                Courses automatically scroll · Hover or swipe to pause
              </p>
            </>
          )}
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="public-cta-section">
        <div className="container">
          <h2>Ready to start learning?</h2>

          <p>
            Take the first step towards developing new skills.
          </p>

          <Link
            to="/admission"
            className="public-primary-button"
          >
            Enquire for Admission
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>

    </main>
  );
}

export default Courses;
