
import { useEffect, useState } from "react";
import {
  Link,
  useParams,
  useNavigate,
  useLocation,
} from "react-router-dom";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

function StudentCourseDetails() {
  const { id } = useParams();

  const navigate = useNavigate();
  const location = useLocation();

  const { user } = useAuth();

  const [course, setCourse] = useState(null);
  const [categoryName, setCategoryName] = useState("N/A");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Enrollment states
  const [enrolling, setEnrolling] = useState(false);
  const [enrollmentMessage, setEnrollmentMessage] = useState("");
  const [enrollmentError, setEnrollmentError] = useState("");
  const [enrollmentId, setEnrollmentId] = useState(null);

  // Fetch Course Details
  useEffect(() => {
    const fetchCourseDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`core/course/${id}/`);
        const courseData = response.data;

        setCourse(courseData);

        const categoryResponse = await api.get("core/category/");

        const categoryData = Array.isArray(categoryResponse.data)
          ? categoryResponse.data
          : categoryResponse.data.results || [];

        const categoryId =
          typeof courseData.category === "object"
            ? courseData.category?.id
            : courseData.category;

        const category = categoryData.find(
          (item) => String(item.id) === String(categoryId)
        );

        setCategoryName(category?.title || "N/A");
      } catch (error) {
        console.error("Course details error:", error);

        setError(
          error.response?.data?.detail ||
            "Unable to load course details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCourseDetails();
  }, [id]);

  // Handle Enrollment
  const handleEnrollment = async () => {
    // Guest user: redirect to Login
    if (!user) {
      navigate("/login", {
        state: {
          from: {
            pathname: location.pathname,
          },
        },
      });

      return;
    }

    // Only Student can enroll
    if (user.role !== "student") {
      setEnrollmentError(
        "Only students can enroll in courses."
      );
      return;
    }

    try {
      setEnrolling(true);
      setEnrollmentMessage("");
      setEnrollmentError("");

      const response = await api.post("core/enrollment/", {
        course: Number(id),
      });

      console.log("Enrollment response:", response.data);

      setEnrollmentMessage(
        "Enrollment successful! Please complete your payment."
      );

      setEnrollmentId(response.data.id);
    } catch (error) {
      console.error("Enrollment error:", error);

      const errorData = error.response?.data;

      const message =
        errorData?.detail ||
        errorData?.non_field_errors?.[0] ||
        errorData?.course?.[0] ||
        "Enrollment failed. Please try again.";

      setEnrollmentError(message);
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) {
    return (
      <div className="container mt-5">
        Loading course details...
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mt-5">
        <div className="alert alert-danger">{error}</div>

        <Link to="/student/courses" className="btn btn-secondary">
          Back to Courses
        </Link>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="container mt-5">
        Course not found.
      </div>
    );
  }

  return (
    <div className="container mt-5">
      <div className="card shadow">
        {course.banner && (
          <img
            src={course.banner}
            className="card-img-top"
            alt={course.title}
            style={{
              height: "350px",
              objectFit: "cover",
            }}
          />
        )}

        <div className="card-body p-4">
          <h2 className="mb-3">{course.title}</h2>

          <p>
            <strong>Category:</strong> {categoryName}
          </p>

          <hr />

          <h5>Course Description</h5>
          <p>{course.description}</p>

          <hr />

          <p>
            <strong>Price:</strong> ৳{course.price}
          </p>

          <p>
            <strong>Duration:</strong> {course.duration} hours
          </p>

          <p>
            <strong>Instructor:</strong>{" "}
            {course.instructor?.username || "N/A"}
          </p>

          <p>
            <strong>Status:</strong>{" "}
            {course.is_active ? "Active" : "Inactive"}
          </p>

          <hr />

          {/* Enrollment Messages */}
          {enrollmentMessage && (
            <div className="alert alert-success">
              {enrollmentMessage}
            </div>
          )}

          {enrollmentError && (
            <div className="alert alert-danger">
              {enrollmentError}
            </div>
          )}

          {/* Proceed to Payment */}
          {enrollmentId && (
            <button
              className="btn btn-success me-2"
              onClick={() =>
                navigate(`/student/payment/${enrollmentId}`)
              }
            >
              Proceed to Payment
            </button>
          )}

          {/* Enroll Button */}
          {course.is_active && !enrollmentId && (
            <button
              className="btn btn-primary me-2"
              onClick={handleEnrollment}
              disabled={enrolling || !!enrollmentMessage}
            >
              {enrolling
                ? "Enrolling..."
                : !user
                  ? "Login to Enroll"
                  : "Enroll Now"}
            </button>
          )}

          <Link
            to="/student/courses"
            className="btn btn-secondary"
          >
            Back to Courses
          </Link>
        </div>
      </div>
    </div>
  );
}

export default StudentCourseDetails;
