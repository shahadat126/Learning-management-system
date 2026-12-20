
import { useAuth } from "../../context/AuthContext";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

function CourseList() {
  const { user } = useAuth();

  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [enrollmentCounts, setEnrollmentCounts] = useState({});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [totalCourses, setTotalCourses] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  const createCourseUrl =
    user?.role === "admin"
      ? "/admin/courses/create"
      : "/teacher/courses/create";

  const editCourseUrl = (id) =>
    user?.role === "admin"
      ? `/admin/courses/edit/${id}`
      : `/teacher/courses/edit/${id}`;

  const fetchCategories = async () => {
    try {
      const response = await api.get("core/category/");
      const data = response.data.results ?? response.data;

      setCategories(data);
    } catch (err) {
      console.error("Category fetching error:", err);
    }
  };

  const fetchCourses = async (
    page = 1,
    search = searchTerm,
    category = selectedCategory
  ) => {
    try {
      setLoading(true);
      setError("");

      const params = { page };

      if (search.trim()) {
        params.search = search.trim();
      }

      if (category) {
        params.category = category;
      }

      const response = await api.get("core/course/", { params });

      setCourses(response.data.results || []);
      setCurrentPage(page);

      const count = response.data.count || 0;

      setTotalCourses(count);
      setTotalPages(Math.ceil(count / 5));
    } catch (err) {
      console.error("Course fetching error:", err);
      setError(
        err.response?.data?.detail || "Unable to load courses."
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchEnrollmentCounts = async () => {
    try {
      const response = await api.get("core/enrollment/");
      const enrollments = response.data;

      const counts = {};

      enrollments.forEach((enrollment) => {
        const courseId = enrollment.course;

        counts[courseId] = (counts[courseId] || 0) + 1;
      });

      setEnrollmentCounts(counts);
    } catch (err) {
      console.error(
        "Enrollment count error:",
        err.response?.data || err.message
      );
    }
  };

  // Get category name instead of category ID
  const getCategoryName = (course) => {
    if (typeof course.category === "object" && course.category !== null) {
      return course.category.title || "Unknown";
    }

    const category = categories.find(
      (item) => String(item.id) === String(course.category)
    );

    return category?.title || "Unknown";
  };

  // Fetch initial data
  useEffect(() => {
    fetchCourses();
    fetchCategories();
    fetchEnrollmentCounts();
  }, []);

  // Activate or deactivate course
  const handleToggleStatus = async (course) => {
    const newStatus = !course.is_active;

    try {
      const response = await api.patch(
        `core/course/${course.id}/`,
        { is_active: newStatus }
      );

      setCourses((previousCourses) =>
        previousCourses.map((item) =>
          item.id === course.id
            ? { ...item, ...response.data }
            : item
        )
      );

    } catch (err) {
      console.error(
        "Course status update error:",
        err.response?.data || err.message
      );

      alert(
        err.response?.data?.detail ||
        "Unable to update course status."
      );
    }
  };

  // Delete course
  const handleDelete = async (courseId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this course?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`core/course/${courseId}/`);

      setCourses((previousCourses) =>
        previousCourses.filter(
          (course) => course.id !== courseId
        )
      );

      setTotalCourses((previousTotal) => previousTotal - 1);

      alert("Course deleted successfully!");

    } catch (err) {
      console.error("Course deletion error:", err);

      alert(
        err.response?.data?.detail ||
        "Unable to delete course."
      );
    }
  };

  // Reset search and category filter
  const handleResetFilters = () => {
    setSearchTerm("");
    setSelectedCategory("");
    fetchCourses(1, "", "");
  };

  const totalEnrollments = Object.values(enrollmentCounts).reduce(
    (total, count) => total + count,
    0
  );

  // Loading state
  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div
          className="spinner-border text-primary"
          role="status"
        />
        <p className="text-muted mt-3 mb-0">
          Loading courses...
        </p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">
          {error}
        </div>

        <button
          className="btn btn-primary"
          onClick={() => fetchCourses()}
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="container-fluid px-3 px-lg-4 py-4">

      {/* Page Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">

        <div>
          <h2 className="fw-bold mb-1">
            Course Management
          </h2>

          <p className="text-muted mb-0">
            Manage courses, instructors and student enrollments.
          </p>
        </div>

        <Link
          to={createCourseUrl}
          className="btn btn-primary px-4 py-2"
        >
          <i className="bi bi-plus-circle me-2"></i>
          Create New Course
        </Link>

      </div>

      {/* Summary Cards */}
      <div className="row g-3 mb-4">

        <div className="col-12 col-md-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body d-flex align-items-center gap-3">

              <div
                className="bg-primary bg-opacity-10 text-primary rounded-3 d-flex align-items-center justify-content-center"
                style={{ width: "55px", height: "55px" }}
              >
                <i className="bi bi-journal-bookmark fs-3"></i>
              </div>

              <div>
                <p className="text-muted mb-1">
                  Total Courses
                </p>

                <h3 className="fw-bold mb-0">
                  {totalCourses}
                </h3>
              </div>

            </div>
          </div>
        </div>

        <div className="col-12 col-md-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body d-flex align-items-center gap-3">

              <div
                className="bg-success bg-opacity-10 text-success rounded-3 d-flex align-items-center justify-content-center"
                style={{ width: "55px", height: "55px" }}
              >
                <i className="bi bi-people fs-3"></i>
              </div>

              <div>
                <p className="text-muted mb-1">
                  Total Enrollments
                </p>

                <h3 className="fw-bold mb-0">
                  {totalEnrollments}
                </h3>
              </div>

            </div>
          </div>
        </div>

      </div>

      {/* Search and Filters */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">

          <div className="row g-3 align-items-end">

            <div className="col-12 col-lg-5">
              <label className="form-label fw-semibold">
                Search Course
              </label>

              <div className="input-group">
                <span className="input-group-text bg-light">
                  <i className="bi bi-search"></i>
                </span>

                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter course title..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      fetchCourses(1, searchTerm, selectedCategory);
                    }
                  }}
                />
              </div>
            </div>

            <div className="col-12 col-lg-4">
              <label className="form-label fw-semibold">
                Filter by Category
              </label>

              <select
                className="form-select"
                value={selectedCategory}
                onChange={(e) => {
                  const value = e.target.value;

                  setSelectedCategory(value);
                  fetchCourses(1, searchTerm, value);
                }}
              >
                <option value="">All Categories</option>

                {categories.map((category) => (
                  <option
                    key={category.id}
                    value={category.id}
                  >
                    {category.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-6 col-lg-1">
              <button
                className="btn btn-primary w-100"
                onClick={() =>
                  fetchCourses(1, searchTerm, selectedCategory)
                }
                title="Search"
              >
                <i className="bi bi-search"></i>
              </button>
            </div>

            <div className="col-6 col-lg-2">
              <button
                className="btn btn-outline-secondary w-100"
                onClick={handleResetFilters}
              >
                <i className="bi bi-arrow-counterclockwise me-1"></i>
                Reset
              </button>
            </div>

          </div>
        </div>
      </div>

      {/* Course Table */}
      <div className="card border-0 shadow-sm">

        <div className="card-header bg-white py-3">
          <div className="d-flex justify-content-between align-items-center">

            <h5 className="fw-bold mb-0">
              <i className="bi bi-collection me-2 text-primary"></i>
              Course List
            </h5>

            <span className="badge bg-light text-dark border">
              {courses.length} Courses on this page
            </span>

          </div>
        </div>

        <div className="card-body p-0">

          {courses.length === 0 ? (
            <div className="text-center py-5">

              <i className="bi bi-journal-x display-4 text-muted"></i>

              <h5 className="mt-3">
                No courses found
              </h5>

              <p className="text-muted">
                Try changing your search or category filter.
              </p>

              <button
                className="btn btn-outline-primary"
                onClick={handleResetFilters}
              >
                Reset Filters
              </button>

            </div>
          ) : (

            <div className="table-responsive">

              <table className="table table-hover align-middle mb-0">

                <thead className="table-light">
                  <tr>
                    <th className="ps-3">Course</th>
                    <th>Category</th>
                    <th>Instructor</th>
                    <th className="text-center">
                      Enrollments
                    </th>
                    <th>Price</th>
                    <th>Duration</th>
                    <th className="text-center">Status</th>
                    <th className="text-center pe-3">Actions</th>
                  </tr>
                </thead>

                <tbody>

                  {courses.map((course) => (

                    <tr key={course.id}>

                      {/* Course Banner and Title */}
                      <td className="ps-3" style={{ minWidth: "220px" }}>

                        <div className="d-flex align-items-center gap-3">

                          {course.banner ? (
                            <img
                              src={course.banner}
                              alt={course.title}
                              className="rounded"
                              style={{
                                width: "65px",
                                height: "50px",
                                objectFit: "cover",
                              }}
                            />
                          ) : (
                            <div
                              className="bg-light rounded d-flex align-items-center justify-content-center text-muted"
                              style={{
                                width: "65px",
                                height: "50px",
                                flexShrink: 0,
                              }}
                            >
                              <i className="bi bi-image fs-4"></i>
                            </div>
                          )}

                          <div className="fw-semibold">
                            {course.title}
                          </div>

                        </div>

                      </td>

                      {/* Category Name */}
                      <td style={{ minWidth: "140px" }}>
                        <span className="badge bg-light text-dark border">
                          {getCategoryName(course)}
                        </span>
                      </td>

                      {/* Instructor */}
                      <td style={{ minWidth: "140px" }}>

                        <div className="fw-semibold">
                          {course.instructor_name ||
                            course.instructor_username ||
                            "N/A"}
                        </div>

                        {course.instructor_username && (
                          <small className="text-muted">
                            @{course.instructor_username}
                          </small>
                        )}

                      </td>

                      {/* Enrollment Count */}
                      <td className="text-center">

                        <span className="badge bg-info bg-opacity-25 text-dark px-3 py-2 rounded-pill">
                          <i className="bi bi-people me-1"></i>
                          {enrollmentCounts[course.id] || 0}
                        </span>

                      </td>

                      {/* Price */}
                      <td className="fw-semibold text-nowrap">
                        ৳{Number(course.price).toLocaleString("en-BD")}
                      </td>

                      {/* Duration */}
                      <td className="text-nowrap">
                        {course.duration}
                      </td>

                      {/* Status */}
                      <td className="text-center">

                        <div className="d-flex flex-column align-items-center gap-2">

                          <span
                            className={`badge rounded-pill px-3 py-2 ${
                              course.is_active
                                ? "bg-success"
                                : "bg-secondary"
                            }`}
                          >
                            {course.is_active ? "Active" : "Inactive"}
                          </span>

                          <button
                            className={`btn btn-sm ${
                              course.is_active
                                ? "btn-outline-warning"
                                : "btn-outline-success"
                            }`}
                            onClick={() => handleToggleStatus(course)}
                          >
                            {course.is_active
                              ? "Deactivate"
                              : "Activate"}
                          </button>

                        </div>

                      </td>

                      {/* Actions */}
                      <td className="pe-3">

                        <div className="d-flex flex-wrap justify-content-center gap-2">

                          <Link
                            to={
                              user?.role === "admin"
                                ? `/admin/courses/${course.id}`
                                : `/teacher/courses/${course.id}`
                            }
                            className="btn btn-sm btn-outline-info"
                            title="View course details"
                          >
                            <i className="bi bi-eye me-1"></i>
                            View
                          </Link>

                          <Link
                            to={editCourseUrl(course.id)}
                            className="btn btn-sm btn-outline-primary"
                            title="Edit course"
                          >
                            <i className="bi bi-pencil-square me-1"></i>
                            Edit
                          </Link>

                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDelete(course.id)}
                            title="Delete course"
                          >
                            <i className="bi bi-trash me-1"></i>
                            Delete
                          </button>

                        </div>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </div>

        {/* Pagination */}
        {totalCourses > 0 && (
          <div className="card-footer bg-white py-3">

            <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">

              <p className="text-muted mb-0">
                Showing {courses.length} courses on this page
                {" "} | Total Courses:{" "}
                <strong>{totalCourses}</strong>
              </p>

              <div className="d-flex align-items-center gap-2">

                <button
                  className="btn btn-outline-primary btn-sm"
                  disabled={currentPage === 1}
                  onClick={() => fetchCourses(currentPage - 1)}
                >
                  <i className="bi bi-chevron-left me-1"></i>
                  Previous
                </button>

                <span className="fw-semibold text-nowrap">
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  className="btn btn-outline-primary btn-sm"
                  disabled={currentPage === totalPages}
                  onClick={() => fetchCourses(currentPage + 1)}
                >
                  Next
                  <i className="bi bi-chevron-right ms-1"></i>
                </button>

              </div>

            </div>

          </div>
        )}

      </div>

    </div>
  );
}

export default CourseList;
