
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

function MyCourses() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch student's enrollments
  const fetchMyCourses = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("core/enrollment/");

      const data = response.data;

      setEnrollments(
        Array.isArray(data) ? data : data.results || []
      );

    } catch (err) {
      console.error("My courses error:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to load your courses."
      );

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyCourses();
  }, []);

  // Loading
  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary"></div>
        <p className="mt-2">Loading your courses...</p>
      </div>
    );
  }

  // Error
  if (error) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">
          {error}
        </div>

        <button
          className="btn btn-primary"
          onClick={fetchMyCourses}
        >
          Try Again
        </button>
      </div>
    );
  }

  // Main Page
  return (
    <div className="container py-5">

      <div className="mb-4">
        <h2 className="fw-bold">My Courses</h2>
        <p className="text-muted">
          View your enrolled courses and learning progress.
        </p>
      </div>

      {enrollments.length === 0 ? (
        <div className="alert alert-info">
          You have not enrolled in any courses yet.

          <div className="mt-3">
            <Link
              to="/student/courses"
              className="btn btn-primary"
            >
              Browse Courses
            </Link>
          </div>
        </div>
      ) : (

        <div className="row">

          {enrollments.map((enrollment) => {

            const course = enrollment.course_details;

            if (!course) {
              return null;
            }

            return (
              <div
                className="col-md-6 col-lg-4 mb-4"
                key={enrollment.id}
              >

                <div className="card h-100 shadow-sm">

                  {/* Course Banner */}
                  {course.banner && (
                    <img
                      src={
                        course.banner.startsWith("http")
                          ? course.banner
                          : `http://127.0.0.1:8000${course.banner}`
                      }
                      className="card-img-top"
                      alt={course.title}
                      style={{
                        height: "200px",
                        objectFit: "cover",
                      }}
                    />
                  )}

                  <div className="card-body">

                    {/* Course Title */}
                    <h5 className="card-title fw-bold">
                      {course.title}
                    </h5>

                    {/* Instructor */}
                    <p className="text-muted mb-2">
                      <strong>Instructor:</strong>{" "}
                      {course.instructor_name}
                    </p>

                    {/* Price */}
                    <p>
                      <strong>Price:</strong>{" "}
                      ৳{enrollment.price}
                    </p>

                    {/* Enrollment Status */}
                    <div className="mb-3">

                      {enrollment.is_active ? (
                        <span className="badge bg-success">
                          Enrolled / Approved
                        </span>
                      ) : (
                        <span className="badge bg-warning text-dark">
                          Payment Pending Approval
                        </span>
                      )}

                    </div>

                    {/* Progress */}
                    <div className="mb-3">

                      <div className="d-flex justify-content-between">
                        <strong>Progress</strong>
                        <span>{enrollment.progress}%</span>
                      </div>

                      <div
                        className="progress"
                        style={{ height: "10px" }}
                      >
                        <div
                          className="progress-bar"
                          role="progressbar"
                          style={{
                            width: `${Math.min(
                              100,
                              Math.max(0, enrollment.progress)
                            )}%`,
                          }}
                          aria-valuenow={enrollment.progress}
                          aria-valuemin="0"
                          aria-valuemax="100"
                        ></div>
                      </div>

                    </div>

                    {/* Learning Button */}
                    {enrollment.is_active && (
                      <Link
                        to={`/student/learn/${course.id}`}
                        className="btn btn-primary w-100"
                      >
                        Continue Learning
                      </Link>
                    )}

                    {/* Completed */}
                    {enrollment.is_completed && (
                      <div className="alert alert-success mt-3 mb-0">
                        Course Completed!
                      </div>
                    )}

                  </div>

                </div>

              </div>
            );
          })}

        </div>

      )}

    </div>
  );
}

export default MyCourses;
