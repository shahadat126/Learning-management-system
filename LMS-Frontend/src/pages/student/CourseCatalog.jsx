
import HeroSection from "../../components/HeroSection";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

function CourseCatalog() {
  const [categories, setCategories] = useState([]);

  const [onlineCourses, setOnlineCourses] = useState([]);
  const [offlineCourses, setOfflineCourses] = useState([]);

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [onlinePagination, setOnlinePagination] = useState({
    currentPage: 1,
    totalCourses: 0,
    totalPages: 1,
  });

  const [offlinePagination, setOfflinePagination] = useState({
    currentPage: 1,
    totalCourses: 0,
    totalPages: 1,
  });

  // Fetch Categories
  const fetchCategories = async () => {
    try {
      const response = await api.get("core/category/");
      const data = response.data;

      setCategories(
        Array.isArray(data) ? data : data.results || []
      );
    } catch (error) {
      console.error("Category fetch error:", error);
    }
  };

  // Fetch Online or Offline Courses
  const fetchCourses = async (
    courseType,
    page = 1,
    searchValue = search,
    categoryValue = selectedCategory
  ) => {
    try {
      const response = await api.get("core/course/", {
        params: {
          search: searchValue,
          category: categoryValue,
          course_type: courseType,
          page: page,
        },
      });

      const data = response.data;

      const courseList = Array.isArray(data)
        ? data
        : data.results || [];

      const total = Array.isArray(data)
        ? data.length
        : data.count || 0;

      const paginationData = {
        currentPage: page,
        totalCourses: total,
        totalPages: Math.max(1, Math.ceil(total / 6)),
      };

      if (courseType === "online") {
        setOnlineCourses(courseList);
        setOnlinePagination(paginationData);
      } else {
        setOfflineCourses(courseList);
        setOfflinePagination(paginationData);
      }
    } catch (error) {
      console.error(`${courseType} course fetch error:`, error);
      throw error;
    }
  };

  // Fetch Both Course Types
  const fetchAllCourses = async (
    searchValue = "",
    categoryValue = "",
    onlinePage = 1,
    offlinePage = 1
  ) => {
    try {
      setLoading(true);
      setError("");

      await Promise.all([
        fetchCourses(
          "online",
          onlinePage,
          searchValue,
          categoryValue
        ),
        fetchCourses(
          "offline",
          offlinePage,
          searchValue,
          categoryValue
        ),
      ]);
    } catch (error) {
      setError(
        error.response?.data?.detail ||
        "Unable to load courses."
      );
    } finally {
      setLoading(false);
    }
  };

  // Initial Load
  useEffect(() => {
    fetchCategories();
    fetchAllCourses();
  }, []);

  // Search
  const handleSearch = (e) => {
    e.preventDefault();

    fetchAllCourses(search, selectedCategory, 1, 1);
  };

  // Category Filter
  const handleCategoryChange = (e) => {
    const categoryId = e.target.value;

    setSelectedCategory(categoryId);

    fetchAllCourses(search, categoryId, 1, 1);
  };

  // Pagination
  const handlePageChange = (courseType, page) => {
    if (courseType === "online") {
      fetchCourses("online", page);
    } else {
      fetchCourses("offline", page);
    }
  };

  // Get Category Name
  const getCategoryName = (category) => {
    const categoryId =
      typeof category === "object" ? category?.id : category;

    const foundCategory = categories.find(
      (item) => String(item.id) === String(categoryId)
    );

    return foundCategory?.title || "N/A";
  };

  // Reusable Course Section
  const renderCourseSection = (
    title,
    courseType,
    courses,
    pagination
  ) => {
    return (
      <section className="mb-5">

        <div className="d-flex justify-content-between align-items-center mb-4">
          <h3 className="fw-bold mb-0">{title}</h3>

          <span className="badge bg-primary fs-6">
            {pagination.totalCourses} Courses
          </span>
        </div>

        <div className="row">

          {courses.length > 0 ? (
            courses.map((course) => (
              <div
                className="col-md-4 mb-4"
                key={course.id}
              >
                <div className="card h-100 shadow-sm">

                  {course.banner && (
                    <img
                      src={course.banner}
                      className="card-img-top"
                      alt={course.title}
                      style={{
                        height: "200px",
                        objectFit: "cover",
                      }}
                    />
                  )}

                  <div className="card-body d-flex flex-column">

                    <div className="mb-2">
                      <span
                        className={`badge ${
                          courseType === "online"
                            ? "bg-success"
                            : "bg-warning text-dark"
                        }`}
                      >
                        {courseType === "online"
                          ? "Online"
                          : "Offline"}
                      </span>
                    </div>

                    <h5 className="card-title">
                      {course.title}
                    </h5>

                    <p>
                      <strong>Category:</strong>{" "}
                      {getCategoryName(course.category)}
                    </p>

                    <p>
                      <strong>Price:</strong> ৳{course.price}
                    </p>

                    <p>
                      <strong>Duration:</strong>{" "}
                      {course.duration} hours
                    </p>

                    <p>
                      <strong>Instructor:</strong>{" "}
                      {course.instructor?.username ||
                        course.instructor_name ||
                        "N/A"}
                    </p>

                    <div className="mt-auto">
                      <Link
                        to={`/student/courses/${course.id}`}
                        className="btn btn-primary"
                      >
                        View Details
                      </Link>
                    </div>

                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-12">
              <p className="text-muted">
                No {courseType} courses found.
              </p>
            </div>
          )}

        </div>

        {/* Separate Pagination */}
        {pagination.totalCourses > 0 && (
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-3 mt-3">

            <p className="text-muted mb-0">
              Total {title}: {pagination.totalCourses}
            </p>

            <div className="d-flex align-items-center gap-2">

              <button
                className="btn btn-outline-primary btn-sm"
                onClick={() =>
                  handlePageChange(
                    courseType,
                    pagination.currentPage - 1
                  )
                }
                disabled={pagination.currentPage === 1}
              >
                Previous
              </button>

              <span className="fw-semibold">
                Page {pagination.currentPage} of{" "}
                {pagination.totalPages}
              </span>

              <button
                className="btn btn-outline-primary btn-sm"
                onClick={() =>
                  handlePageChange(
                    courseType,
                    pagination.currentPage + 1
                  )
                }
                disabled={
                  pagination.currentPage ===
                  pagination.totalPages
                }
              >
                Next
              </button>

            </div>
          </div>
        )}

      </section>
    );
  };

  return (
    <>
      <HeroSection />

      <div id="courses-section" className="container mt-5 mb-5">

        <h2 className="fw-bold mb-4">
          Explore Our Courses
        </h2>

        {/* Search and Category Filter */}
        <form onSubmit={handleSearch} className="row mb-5">

          <div className="col-md-6 mb-2">
            <input
              type="text"
              className="form-control"
              placeholder="Search courses..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="col-md-4 mb-2">
            <select
              className="form-select"
              value={selectedCategory}
              onChange={handleCategoryChange}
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

          <div className="col-md-2 mb-2">
            <button
              type="submit"
              className="btn btn-primary w-100"
            >
              Search
            </button>
          </div>

        </form>

        {loading && (
          <p className="text-center">
            Loading courses...
          </p>
        )}

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        {!loading && !error && (
          <>
            {renderCourseSection(
              "Online Courses",
              "online",
              onlineCourses,
              onlinePagination
            )}

            <hr className="my-5" />

            {renderCourseSection(
              "Offline Courses",
              "offline",
              offlineCourses,
              offlinePagination
            )}
          </>
        )}

      </div>
    </>
  );
}

export default CourseCatalog;
