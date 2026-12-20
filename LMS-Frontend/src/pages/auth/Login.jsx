import { useNavigate, Link, useLocation } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import "./Login.css";

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname;

  // Form states
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  // UI states
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Handle Login
  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const loggedInUser = await login(username, password);

      let dashboardPath = "";

      if (loggedInUser.role === "admin") {
        dashboardPath = "/admin/dashboard";
      } else if (loggedInUser.role === "teacher") {
        dashboardPath = "/teacher/dashboard";
      } else if (loggedInUser.role === "student") {
        dashboardPath = "/student/dashboard";
      } else {
        setError("Invalid user role.");
        return;
      }

      // Return to previous page if available
      navigate(from || dashboardPath, { replace: true });
    } catch (error) {
      console.error("LOGIN ERROR:", error.response?.data || error.message);

      setError(
        error.response?.data?.detail ||
          "Login failed. Please check your username and password.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      

      <div className="login-wrapper">
        {/* Left Side: Login Form */}
        <div className="login-form-section">
        <Link to="/student/courses" className="">
        
        <span className="auth-home-link"><i className="bi bi-mortarboard-fill"></i>Back to Home</span>          
      </Link>
          <div className="login-badge">LEARNER LOGIN</div>

          <h1 className="login-heading">Welcome Back!</h1>

          <p className="login-subtitle">
            আপনার learning journey চালিয়ে যেতে account-এ login করুন।
          </p>

          {error && <div className="login-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            {/* Username */}
            <div className="login-field">
              <label>Username</label>

              <div className="login-input-wrapper">
                <span className="login-input-icon">♙</span>

                <input
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="login-field">
              <label>Password</label>

              <div className="login-input-wrapper">
                <span className="login-input-icon">♙</span>

                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="login-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {/* Forgot Password */}
            <div className="login-forgot-wrapper">
              <Link to="/forgot-password">Forgot Password?</Link>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              className="login-submit-btn"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login to Account →"}
            </button>
          </form>

          {/* Register Link */}
          <p className="login-register-text">
            Don't have an account? <Link to="/register">Register Now</Link>
          </p>
        </div>

        {/* Right Side: Information Panel */}
        <div className="login-info-section">
          <div className="login-decoration"></div>

          <div className="login-info-content">
            <div className="login-info-badge">WELCOME TO OUR LMS</div>

            <h2>Continue your learning journey.</h2>

            <p>
              Login করে আপনার courses, learning progress, এবং personalized
              dashboard access করুন।
            </p>

            <div className="login-benefits">
              <div className="login-benefit">
                <span>✓</span>
                Access your enrolled courses
              </div>

              <div className="login-benefit">
                <span>✓</span>
                Track your learning progress
              </div>

              <div className="login-benefit">
                <span>✓</span>
                Continue learning anytime
              </div>
            </div>

            <Link to="/register" className="login-existing-btn">
              Create a new account <span>→</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
