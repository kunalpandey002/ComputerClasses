import { Users, BookOpen, Award, Clock3, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import "../../styles/PublicPages.css";

const features = [
  {
    icon: Users,
    title: "Personal Guidance",
    description: "Support and guidance to help every student progress.",
  },
  {
    icon: BookOpen,
    title: "Practical Learning",
    description: "Learn concepts through hands-on practice and projects.",
  },
  {
    icon: Award,
    title: "Skill Development",
    description: "Focus on building useful, career-oriented skills.",
  },
  {
    icon: Clock3,
    title: "Flexible Learning",
    description: "A learning environment designed around student needs.",
  },
];

function WhyUs() {
  return (
    <main className="public-page">
      <section className="public-page-hero">
        <div className="container">
          <span className="public-eyebrow">03 · THE COMPUTERCLASSES APPROACH</span>
          <h1>
            A better way to
            <br />
            <span>learn and grow.</span>
          </h1>
          <p>
            We focus on helping learners build confidence, understand
            concepts and develop practical skills.
          </p>
        </div>
      </section>

      <section className="public-content-section">
        <div className="container">
          <div className="public-section-heading">
            <span className="public-eyebrow">WHY CHOOSE US</span>
            <h2>Learning with purpose.</h2>
          </div>

          <div className="public-card-grid public-feature-grid">
            {features.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <article className="public-info-card" key={feature.title}>
                  <span className="public-feature-number">0{index + 1}</span>
                  <div className="public-feature-icon">
                    <Icon size={25} />
                  </div>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="public-cta-section">
        <div className="container">
          <h2>Your learning journey starts here.</h2>
          <p>Explore our programs and take your next step.</p>
          <Link to="/courses" className="public-primary-button">
            View Courses <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </main>
  );
}

export default WhyUs;