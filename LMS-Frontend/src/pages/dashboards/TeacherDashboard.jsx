
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

function TeacherDashboard() {
  const { user, logout } = useAuth();

  const [courses, setCourses] = useState([]);
  const [totalCourses, setTotalCourses] = useState(0);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [courseResponse, enrollmentResponse] =
          await Promise.all([
            api.get("core/course/"),
            api.get("core/enrollment/"),
          ]);

        // Course API is paginated
        const courseData = courseResponse.data;

        const courseList = Array.isArray(courseData)
          ? courseData
          : courseData.results || [];

        setCourses(courseList);

        setTotalCourses(
          courseData.count ?? courseList.length
        );

        // Enrollment API
        const enrollmentData = enrollmentResponse.data;

        const enrollmentList = Array.isArray(enrollmentData)
          ? enrollmentData
          : enrollmentData.results || [];

        setEnrollments(enrollmentList);

      } catch (err) {
        console.error("Teacher Dashboard Error:", err);

        setError(
          "Failed to load dashboard information. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Unique students
  const uniqueStudents = new Set(
    enrollments
      .map((enrollment) => enrollment.student_details?.id)
      .filter((id) => id !== undefined && id !== null)
  );

  const totalStudents = uniqueStudents.size;

  // Active enrollments
  const activeEnrollments = enrollments.filter(
    (enrollment) => enrollment.is_active === true
  ).length;

  // Completed enrollments
  const completedEnrollments = enrollments.filter(
    (enrollment) => enrollment.is_completed === true
  ).length;

  // Course-wise enrollment report
  const courseReport = courses.map((course) => {
    const courseEnrollments = enrollments.filter(
      (enrollment) =>
        enrollment.course_details?.id === course.id
    );

    return {
      id: course.id,
      title: course.title,
      total: courseEnrollments.length,
      active: courseEnrollments.filter(
        (enrollment) => enrollment.is_active === true
      ).length,
      completed: courseEnrollments.filter(
        (enrollment) => enrollment.is_completed === true
      ).length,
    };
  });

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <h4>Loading Teacher Dashboard...</h4>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5">

      <h1>Teacher Dashboard</h1>

      <p className="text-muted">
        Welcome, {user?.username}!
      </p>

      <p>
        Your role: <strong>{user?.role}</strong>
      </p>

      {/* Dashboard Summary */}
      <div className="row g-3 mt-3">

        <div className="col-md-3">
          <div className="card shadow-sm p-3">
            <h6>My Courses</h6>
            <h2>{totalCourses}</h2>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card shadow-sm p-3">
            <h6>Total Students</h6>
            <h2>{totalStudents}</h2>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card shadow-sm p-3">
            <h6>Active Enrollments</h6>
            <h2>{activeEnrollments}</h2>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card shadow-sm p-3">
            <h6>Completed Enrollments</h6>
            <h2>{completedEnrollments}</h2>
          </div>
        </div>

      </div>

      {/* Course-wise Enrollment Report */}
      <div className="card shadow-sm p-4 mt-4">

        <h4>Course-wise Enrollment Report</h4>

        {courseReport.length === 0 ? (
          <p className="text-muted">
            You have not created any courses yet.
          </p>
        ) : (
          courseReport.map((course) => {
            const percentage =
              totalStudents > 0
                ? (course.total / Math.max(
                    1,
                    enrollments.length
                  )) * 100
                : 0;

            return (
              <div key={course.id} className="mb-4">

                <div className="d-flex justify-content-between">
                  <strong>{course.title}</strong>
                  <span>
                    {course.total} Enrollments
                  </span>
                </div>

                <div
                  className="progress mt-2"
                  style={{ height: "12px" }}
                >
                  <div
                    className="progress-bar bg-primary"
                    role="progressbar"
                    style={{
                      width: `${percentage}%`,
                    }}
                    aria-valuenow={percentage}
                    aria-valuemin="0"
                    aria-valuemax="100"
                  />
                </div>

                <small className="text-muted">
                  Active: {course.active} |
                  Completed: {course.completed}
                </small>

              </div>
            );
          })
        )}

      </div>

           

    </div>
  );
}

export default TeacherDashboard;
