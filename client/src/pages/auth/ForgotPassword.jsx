
import { Link } from "react-router-dom";
import { GraduationCap } from "lucide-react";

function ForgotPassword() {
  return (
    <main className="auth-loading">
      <div style={{ textAlign: "center", padding: "25px" }}>
        <GraduationCap size={38} color="#a9824f" />
        <h2>Forgot Password?</h2>
        <p>
          Please contact your institute administrator
          to reset your account password.
        </p>
        <Link to="/login" style={{ color: "#a9824f" }}>
          Back to Login
        </Link>
      </div>
    </main>
  );
}

export default ForgotPassword;
