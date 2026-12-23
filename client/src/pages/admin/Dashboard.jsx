
import {
  Users,
  BookOpen,
  IndianRupee,
  UserPlus,
  CalendarCheck,
  ArrowUpRight,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import "../../styles/Dashboard.css";

function Dashboard() {
  const { user } = useAuth();

  const stats = [
    { title: "Total Students", value: "—", icon: Users, note: "Student records" },
    { title: "Total Teachers", value: "—", icon: UserPlus, note: "Teacher records" },
    { title: "Active Courses", value: "—", icon: BookOpen, note: "Available courses" },
    { title: "Fees Collected", value: "—", icon: IndianRupee, note: "Payment overview" },
  ];

  return (
    <div className="dashboard-page">
      <section className="dashboard-welcome">
        <div>
          <span className="dashboard-eyebrow">INSTITUTE OVERVIEW</span>
          <h1>Welcome back, {user?.name || "Administrator"}</h1>
          <p>Here is what is happening at your institute today.</p>
        </div>
        <div className="dashboard-welcome-icon">
          <CalendarCheck size={30} />
        </div>
      </section>

      <section className="dashboard-stats">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <article className="dashboard-stat-card" key={item.title}>
              <div className="dashboard-stat-top">
                <div className="dashboard-stat-icon">
                  <Icon size={21} />
                </div>
                <ArrowUpRight size={17} className="dashboard-stat-arrow" />
              </div>

              <span>{item.title}</span>
              <h2>{item.value}</h2>
              <p>{item.note}</p>
            </article>
          );
        })}
      </section>

      <section className="dashboard-lower">
        <article className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h3>Recent Admissions</h3>
              <p>Latest student admission activity</p>
            </div>
          </div>

          <div className="dashboard-empty">
            <Users size={27} />
            <strong>Admission data will appear here</strong>
            <span>Connect the admission module to view records.</span>
          </div>
        </article>

        <article className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h3>Quick Overview</h3>
              <p>Institute management shortcuts</p>
            </div>
          </div>

          <div className="dashboard-quick-list">
            <div><Users size={18} /><span>Manage Students</span></div>
            <div><BookOpen size={18} /><span>Manage Courses</span></div>
            <div><CalendarCheck size={18} /><span>View Attendance</span></div>
            <div><IndianRupee size={18} /><span>Manage Fees</span></div>
          </div>
        </article>
      </section>
    </div>
  );
}

export default Dashboard;
