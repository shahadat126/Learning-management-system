import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./HeroSection.css";

// Import images from local folder
import learningImage1 from "./images/learning.jpeg";
import learningImage2 from "./images/learningimage.jpeg";
import learningImage3 from "./images/learningimage2.jpeg";

// Slider images
const sliderImages = [learningImage1, learningImage2, learningImage3];

function HeroSection() {
  const { user } = useAuth();

  const [currentSlide, setCurrentSlide] = useState(0);

  // Role-wise dashboard routes
  const dashboardRoutes = {
    admin: "/admin/dashboard",
    teacher: "/teacher/dashboard",
    student: "/student/dashboard",
  };

  // Dynamic button text
  const buttonText = user ? "My Dashboard" : "Join With Us";

  // Dynamic button destination
  const buttonPath = user
    ? dashboardRoutes[user.role] || "/student/courses"
    : "/register";

  // Automatic slider
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % sliderImages.length);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  // Next slide
  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % sliderImages.length);
  };

  // Previous slide
  const prevSlide = () => {
    setCurrentSlide(
      (prev) => (prev - 1 + sliderImages.length) % sliderImages.length,
    );
  };

  // Scroll to Course List
  const handleExploreCourses = () => {
    const courseSection = document.getElementById("courses-section");

    courseSection?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <section className="hero-section">
      <div className="container">
        <div className="row align-items-center">
          {/* Left Content */}
          <div className="col-lg-6">
            <div className="hero-content">
              <span className="hero-badge">
                Learn consistently, Be skilled , Success will find you Tomorrow
              </span>

              <h1 className="hero-title">
                Expose. Express.
                <span> Get Hired.</span>
              </h1>

              <p className="hero-description">
                Industry-focused courses designed to make you job-ready. Join
                learners mastering web development, Python, Django, React, and
                modern technology skills with expert-led courses and hands-on
                projects.
              </p>

              <div className="hero-buttons">
                {/* Dynamic Dashboard / Registration Button */}
                <Link to={buttonPath} className="btn hero-btn-primary">
                  {buttonText}
                </Link>

                {/* Explore Courses Button */}
                <button
                  type="button"
                  onClick={handleExploreCourses}
                  className="btn hero-btn-secondary"
                >
                  Explore Courses
                </button>
              </div>

              <div className="hero-features">
                <span>✓ Practical Projects</span>
                <span>✓ Expert Instructors</span>
                <span>✓ Learn at Your Pace</span>
              </div>
            </div>
          </div>

          {/* Right Image Slider + Contact Buttons */}

          {/* Right Image Slider + WhatsApp Button */}
          <div className="col-lg-6">
            <div className="hero-image-wrapper">
              {/* Outer wrapper */}
              <div className="hero-slider-container">
                {/* Actual Image Slider */}
                <div className="hero-slider">
                  {sliderImages.map((image, index) => (
                    <img
                      key={index}
                      src={image}
                      alt={`Learning slide ${index + 1}`}
                      className={`hero-slider-image ${
                        currentSlide === index ? "active" : ""
                      }`}
                    />
                  ))}

                  <button
                    type="button"
                    className="slider-control slider-prev"
                    onClick={prevSlide}
                    aria-label="Previous image"
                  >
                    &#10094;
                  </button>

                  <button
                    type="button"
                    className="slider-control slider-next"
                    onClick={nextSlide}
                    aria-label="Next image"
                  >
                    &#10095;
                  </button>

                  <div className="slider-dots">
                    {sliderImages.map((_, index) => (
                      <button
                        key={index}
                        type="button"
                        className={`slider-dot ${
                          currentSlide === index ? "active" : ""
                        }`}
                        onClick={() => setCurrentSlide(index)}
                        aria-label={`Go to slide ${index + 1}`}
                      />
                    ))}
                  </div>
                </div>

                {/* WhatsApp Button - Outside the slider */}
                <a
                  href="https://wa.me/8801568570470"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="whatsapp-overlay-btn"
                >
                  <i className="bi bi-whatsapp"></i>
                  WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
