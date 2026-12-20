import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import "./Register.css";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    username: "",
    email: "",
    mobile_no: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Full Name থেকে First Name ও Last Name তৈরি
  const handleFullNameChange = (e) => {
    const fullName = e.target.value.trimStart();
    const nameParts = fullName.trim().split(/\s+/);

    setFormData((prev) => ({
      ...prev,
      first_name: fullName ? nameParts[0] : "",
      last_name: fullName ? nameParts.slice(1).join(" ") : "",
    }));
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.first_name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    try {
      setLoading(true);

      const { confirmPassword, ...registrationData } = formData;

      await api.post("users/", registrationData);

      alert("Registration successful! Please login.");
      navigate("/login");
    } catch (err) {
      console.error("Registration error:", err);

      const errors = err.response?.data;

      if (errors && typeof errors === "object") {
        setError(
          Object.entries(errors)
            .map(
              ([field, messages]) =>
                `${field}: ${
                  Array.isArray(messages) ? messages.join(", ") : messages
                }`,
            )
            .join(" | "),
        );
      } else {
        setError("Registration failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-wrapper">
        {/* Left Side: Registration Form */}
        <div className="register-form-section">
          <Link to="/student/courses" className="">
            <span className="auth-home-link">
              <i className="bi bi-mortarboard-fill"></i>Back to Home
            </span>
          </Link>

          <div className="register-badge">LEARNER REGISTRATION</div>

          <h1 className="register-heading">Registration Form</h1>

          <p className="register-subtitle">
            নিচের form পূরণ করে আপনার learner account তৈরি করুন।
          </p>

          {error && <div className="register-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            {/* Full Name */}
            <div className="register-field">
              <label>Full Name</label>
              <div className="register-input-wrapper">
                <span className="register-input-icon">♙</span>
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={`${formData.first_name}${
                    formData.last_name ? ` ${formData.last_name}` : ""
                  }`}
                  onChange={handleFullNameChange}
                  required
                />
              </div>
            </div>

            {/* Username */}
            <div className="register-field">
              <label>Username</label>
              <div className="register-input-wrapper">
                <span className="register-input-icon">♙</span>
                <input
                  type="text"
                  name="username"
                  placeholder="Choose a username"
                  value={formData.username}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {/* Email */}
            <div className="register-field">
              <label>Email Address</label>
              <div className="register-input-wrapper">
                <span className="register-input-icon">✉</span>
                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {/* Mobile Number */}
            <div className="register-field">
              <label>Phone Number</label>
              <div className="register-input-wrapper">
                <span className="register-input-icon">☎</span>
                <input
                  type="tel"
                  name="mobile_no"
                  placeholder="Enter your phone number"
                  value={formData.mobile_no}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="register-field">
              <label>Password</label>
              <div className="register-input-wrapper">
                <span className="register-input-icon">♙</span>
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              <small className="register-hint">
                Password must contain at least 8 characters.
              </small>
            </div>

            {/* Confirm Password */}
            <div className="register-field">
              <label>Confirm Password</label>
              <div className="register-input-wrapper">
                <span className="register-input-icon">♙</span>
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="register-submit-btn"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account →"}
            </button>
          </form>

          <p className="register-login-text">
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </div>

        {/* Right Side: Information Panel */}
        <div className="register-info-section">
          <div className="register-decoration"></div>

          <div className="register-info-content">
            <div className="register-info-badge">START LEARNING TODAY</div>

            <h2>Create your learner account.</h2>

            <p>
              Registration complete হলে account, course access, এবং dashboard
              use করতে পারবেন।
            </p>

            <div className="register-benefits">
              <div className="register-benefit">
                <span>✓</span>
                Quick registration
              </div>

              <div className="register-benefit">
                <span>✓</span>
                Learner profile access
              </div>

              <div className="register-benefit">
                <span>✓</span>
                Course-ready account
              </div>
            </div>

            <Link to="/login" className="register-existing-btn">
              I already have an account <span>→</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;
