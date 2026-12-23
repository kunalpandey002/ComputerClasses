
import { LogOut, GraduationCap, BookOpen, CalendarCheck, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "../../styles/Dashboard.css";

function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <main className="panel-page">
      <header className="panel-header">
        <Link to="/" className="panel-brand">
          <GraduationCap size={25} />
          ComputerClasses
        </Link>

        <button className="panel-logout" onClick={logout}>
          <LogOut size={17} /> Logout
        </button>
      </header>

      <section className="panel-content">
        <span className="panel-eyebrow">STUDENT PORTAL</span>
        <h1>Welcome, {user?.name || "Student"}</h1>
        <p>Your learning journey continues here.</p>

        <div className="panel-cards">
          <article className="panel-card">
            <UserRound />
            <h3>My Profile</h3>
            <p>View your personal information.</p>
          </article>

          <article className="panel-card">
            <BookOpen />
            <h3>My Courses</h3>
            <p>Explore your enrolled courses.</p>
          </article>

          <article className="panel-card">
            <CalendarCheck />
            <h3>Attendance</h3>
            <p>View your attendance records.</p>
          </article>
        </div>

        <p className="panel-note">
          Your Student Portal is connected to the authentication system.
          Student modules will be added next.
        </p>
      </section>
    </main>
  );
}

export default Dashboard;
