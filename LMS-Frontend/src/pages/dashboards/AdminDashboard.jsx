import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

function AdminDashboard() {
  const { user } = useAuth();

  const [stats, setStats] = useState({
    users: 0,
    students: 0,
    teachers: 0,
    admins: 0,
    courses: 0,
    lessons: 0,
    categories: 0,
    enrollments: 0,
    payments: 0,
    pendingPayments: 0,
    approvedPayments: 0,
    rejectedPayments: 0,
  });

  const [courseNames, setCourseNames] = useState({});
  const [enrollmentReport, setEnrollmentReport] = useState([]);
  const [recentLessons, setRecentLessons] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [
          usersResponse,
          coursesResponse,
          categoriesResponse,
          enrollmentsResponse,
          paymentsResponse,
          lessonsResponse,
        ] = await Promise.all([
          api.get("users/"),
          api.get("core/course/"),
          api.get("core/category/"),
          api.get("core/enrollment/"),
          api.get("core/payment/"),
          api.get("core/lesson/"),
        ]);

        const users = usersResponse.data.results ?? usersResponse.data;

        const coursesData = coursesResponse.data;

        const categories =
          categoriesResponse.data.results ?? categoriesResponse.data;

        const enrollments =
          enrollmentsResponse.data.results ?? enrollmentsResponse.data;

        const payments = paymentsResponse.data.results ?? paymentsResponse.data;

        const lessons = lessonsResponse.data.results ?? lessonsResponse.data;

        // Enrollment Report
        const courseMap = {};

        enrollments.forEach((enrollment) => {
          const course = enrollment.course_details;

          if (!course) return;

          const courseId = course.id;

          if (!courseMap[courseId]) {
            courseMap[courseId] = {
              id: courseId,
              title: course.title,
              count: 0,
            };
          }

          courseMap[courseId].count += 1;
        });

        setEnrollmentReport(Object.values(courseMap));

        // Recent Lessons
        const sortedLessons = [...lessons].sort((a, b) => b.id - a.id);
        const latestLessons = sortedLessons.slice(0, 10);

        setRecentLessons(latestLessons);

        // Get unique course IDs
        const courseIds = [
          ...new Set(latestLessons.map((lesson) => lesson.course)),
        ];

        // Fetch course names
        const courseEntries = await Promise.all(
          courseIds.map(async (courseId) => {
            try {
              const response = await api.get(`core/course/${courseId}/`);

              return [courseId, response.data.title];
            } catch (err) {
              console.error("Course fetch error:", err);
              return [courseId, `Course #${courseId}`];
            }
          }),
        );

        setCourseNames(Object.fromEntries(courseEntries));

        // Dashboard Statistics
        setStats({
          users: users.length,

          students: users.filter((item) => item.role === "student").length,

          teachers: users.filter((item) => item.role === "teacher").length,

          admins: users.filter((item) => item.role === "admin").length,

          courses:
            coursesData.count ??
            coursesData.results?.length ??
            coursesData.length,

          lessons: lessons.length,

          categories: categories.length,

          enrollments: enrollments.length,

          payments: payments.length,

          pendingPayments: payments.filter(
            (payment) => payment.status === "pending",
          ).length,

          approvedPayments: payments.filter(
            (payment) => payment.status === "approved",
          ).length,

          rejectedPayments: payments.filter(
            (payment) => payment.status === "rejected",
          ).length,
        });
      } catch (err) {
        console.error(
          "Dashboard data loading failed:",
          err.response?.data || err.message,
        );

        setError("Failed to load dashboard information.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const statCards = [
    { title: "Total Users", value: stats.users, color: "primary" },
    { title: "Total Students", value: stats.students, color: "info" },
    { title: "Total Teachers", value: stats.teachers, color: "success" },
    { title: "Total Admins", value: stats.admins, color: "secondary" },
    { title: "Total Courses", value: stats.courses, color: "primary" },
    { title: "Total Lessons", value: stats.lessons, color: "success" },
    { title: "Categories", value: stats.categories, color: "info" },
    { title: "Total Enrollments", value: stats.enrollments, color: "success" },
    { title: "Total Payments", value: stats.payments, color: "primary" },
    {
      title: "Pending Payments",
      value: stats.pendingPayments,
      color: "warning",
    },
    {
      title: "Approved Payments",
      value: stats.approvedPayments,
      color: "success",
    },
    {
      title: "Rejected Payments",
      value: stats.rejectedPayments,
      color: "danger",
    },
  ];

  const maxEnrollment = Math.max(
    1,
    ...enrollmentReport.map((item) => item.count),
  );

  const paymentStatuses = [
    {
      title: "Approved",
      count: stats.approvedPayments,
      color: "bg-success",
    },
    {
      title: "Pending",
      count: stats.pendingPayments,
      color: "bg-warning",
    },
    {
      title: "Rejected",
      count: stats.rejectedPayments,
      color: "bg-danger",
    },
  ];

  return (
    <div className="container py-5">
      {/* Dashboard Header */}
      <div className="mb-4">
        <h2>Admin Dashboard</h2>
        <p className="text-muted mb-0">Welcome, {user?.username}!</p>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary"></div>
          <p className="mt-2">Loading dashboard...</p>
        </div>
      ) : error ? (
        <div className="alert alert-danger">{error}</div>
      ) : (
        <>
          {/* Statistics */}
          <h4 className="mb-3">Dashboard Overview</h4>

          <div className="row g-4 mb-5">
            {statCards.map((card) => (
              <div className="col-6 col-md-4 col-lg-3" key={card.title}>
                <div className="card shadow-sm h-100">
                  <div className="card-body">
                    <h6 className="text-muted">{card.title}</h6>

                    <h2 className={`text-${card.color}`}>{card.value}</h2>
                  </div>
                </div>
              </div>
            ))}
          </div>

                    {/* Reports */}
          <h4 className="mb-3">Reports & Analytics</h4>

          <div className="row g-4 mb-5">
            {/* Enrollment Report */}
            <div className="col-lg-7">
              <div className="card shadow-sm h-100">
                <div className="card-body">
                  <h5 className="card-title mb-4">Enrollment Report</h5>

                  {enrollmentReport.length === 0 ? (
                    <p className="text-muted">No enrollment data available.</p>
                  ) : (
                    enrollmentReport.map((item) => (
                      <div className="mb-4" key={item.id}>
                        <div className="d-flex justify-content-between mb-2">
                          <strong>{item.title}</strong>
                          <span>{item.count} enrollments</span>
                        </div>

                        <div className="progress" style={{ height: "14px" }}>
                          <div
                            className="progress-bar bg-primary"
                            role="progressbar"
                            style={{
                              width: `${(item.count / maxEnrollment) * 100}%`,
                            }}
                            aria-valuenow={item.count}
                            aria-valuemin="0"
                            aria-valuemax={maxEnrollment}
                          ></div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Payment Report */}
            <div className="col-lg-5">
              <div className="card shadow-sm h-100">
                <div className="card-body">
                  <h5 className="card-title mb-4">Payment Status Report</h5>

                  {stats.payments === 0 ? (
                    <p className="text-muted">No payment data available.</p>
                  ) : (
                    paymentStatuses.map((item) => {
                      const percentage = (item.count / stats.payments) * 100;

                      return (
                        <div className="mb-4" key={item.title}>
                          <div className="d-flex justify-content-between mb-2">
                            <strong>{item.title}</strong>
                            <span>
                              {item.count} ({percentage.toFixed(1)}%)
                            </span>
                          </div>

                          <div className="progress" style={{ height: "14px" }}>
                            <div
                              className={`progress-bar ${item.color}`}
                              role="progressbar"
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default AdminDashboard;
