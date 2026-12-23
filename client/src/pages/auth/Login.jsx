
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  GraduationCap,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import "../../styles/Login.css";

function Login() {
  const { login, user, loading } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (loading) {
    return <div className="auth-loading">Loading...</div>;
  }

  if (user) {
    return (
      <Navigate
        to={
          user.role === "admin"
            ? "/admin/dashboard"
            : "/student/dashboard"
        }
        replace
      />
    );
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setSubmitting(true);

      const loggedInUser = await login(email.trim(), password);

      if (loggedInUser.role === "admin") {
        navigate("/admin/dashboard", { replace: true });
      } else {
        navigate("/student/dashboard", { replace: true });
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to login. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-visual">
        <Link to="/" className="login-brand">
          <span className="login-brand-icon">
            <GraduationCap size={27} />
          </span>
          <span>ComputerClasses</span>
        </Link>

        <div className="login-visual-content">
          <span className="login-eyebrow">LEARN · GROW · SUCCEED</span>

          <h1>
            Your journey
            <br />
            to <em>knowledge</em>
            <br />
            starts here.
          </h1>

          <p>
            A place to learn new skills, discover opportunities
            and build a brighter future.
          </p>

          <div className="login-trust">
            <ShieldCheck size={19} />
            <span>Secure student and administration portal</span>
          </div>
        </div>

        <span className="login-visual-footer">
          © {new Date().getFullYear()} ComputerClasses
        </span>
      </section>

      <section className="login-form-section">
        <div className="login-form-wrapper">
          <Link to="/" className="login-mobile-brand">
            <GraduationCap size={25} />
            ComputerClasses
          </Link>

          <div className="login-heading">
            <span>WELCOME BACK</span>
            <h2>Sign in to your account</h2>
            <p>
              Enter your registered credentials to continue.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            {error && (
              <div className="login-error" role="alert">
                {error}
              </div>
            )}

            <label htmlFor="email">Email Address</label>

            <div className="login-input-wrap">
              <Mail size={19} />
              <input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="username"
                required
              />
            </div>

            <label htmlFor="password">Password</label>

            <div className="login-input-wrap">
              <LockKeyhole size={19} />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            <div className="login-forgot">
              <Link to="/forgot-password">Forgot password?</Link>
            </div>

            <button
              type="submit"
              className="login-submit"
              disabled={submitting}
            >
              {submitting ? "Signing in..." : "Sign In"}
              {!submitting && <ArrowRight size={19} />}
            </button>
          </form>

          <div className="login-bottom">
            <Link to="/">← Back to homepage</Link>
            <p>Secure access for authorised users.</p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Login;
