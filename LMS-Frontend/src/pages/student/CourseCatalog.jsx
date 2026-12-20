import HeroSection from "../../components/HeroSection";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

function CourseCatalog() {
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCourses, setTotalCourses] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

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

  // Fetch Courses with Pagination
  const fetchCourses = async (
    searchValue = "",
    categoryValue = "",
    page = 1
  ) => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("core/course/", {
        params: {
          search: searchValue,
          category: categoryValue,
          page: page,
        },
      });

      const data = response.data;

      // Handle paginated and non-paginated responses
      if (Array.isArray(data)) {
        setCourses(data);
        setTotalCourses(data.length);
        setTotalPages(1);
      } else {
        setCourses(data.results || []);
        setTotalCourses(data.count || 0);
        setTotalPages(
          Math.max(1, Math.ceil((data.count || 0) / 6))
        );
      }

      setCurrentPage(page);

    } catch (error) {
      console.error("Course fetch error:", error);
      setError(
        error.response?.data?.detail || "Unable to load courses."
      );
    } finally {
      setLoading(false);
    }
  };

  // Initial Load
  useEffect(() => {
    fetchCategories();
    fetchCourses();
  }, []);

  // Search Courses
  const handleSearch = (e) => {
    e.preventDefault();

    setCurrentPage(1);

    fetchCourses(search, selectedCategory, 1);
  };

  // Filter by Category
  const handleCategoryChange = (e) => {
    const categoryId = e.target.value;

    setSelectedCategory(categoryId);
    setCurrentPage(1);

    fetchCourses(search, categoryId, 1);
  };

  // Pagination: Next Page
  const handleNextPage = () => {
    if (currentPage < totalPages) {
      fetchCourses(
        search,
        selectedCategory,
        currentPage + 1
      );
    }
  };

  // Pagination: Previous Page
  const handlePreviousPage = () => {
    if (currentPage > 1) {
      fetchCourses(
        search,
        selectedCategory,
        currentPage - 1
      );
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

  return (
    <>
    <HeroSection />
    <div id="courses-section" className="container mt-4">

      <h2 className="mb-4">Available Courses</h2>

      {/* Search and Category Filter */}
      <form onSubmit={handleSearch} className="row mb-4">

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
              <option key={category.id} value={category.id}>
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

      {/* Loading */}
      {loading && <p>Loading courses...</p>}

      {/* Error */}
      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {/* Course Cards */}
      {!loading && !error && (
        <>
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

                    <div className="card-body">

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
                        {course.instructor?.username || "N/A"}
                      </p>

                      <Link
                        to={`/student/courses/${course.id}`}
                        className="btn btn-primary"
                      >
                        View Details
                      </Link>

                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-12">
                <p>No courses found.</p>
              </div>
            )}

          </div>

          {/* Pagination */}
          {totalCourses > 0 && (
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-3 mt-3 mb-4">

              <p className="text-muted mb-0">
                Total Courses: {totalCourses}
              </p>

              <div className="d-flex align-items-center gap-2">

                <button
                  className="btn btn-outline-primary btn-sm"
                  onClick={handlePreviousPage}
                  disabled={currentPage === 1}
                >
                  Previous
                </button>

                <span className="fw-semibold">
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  className="btn btn-outline-primary btn-sm"
                  onClick={handleNextPage}
                  disabled={currentPage === totalPages}
                >
                  Next
                </button>

              </div>

            </div>
          )}
        </>
      )}

    </div>
    </>
  );
}

export default CourseCatalog;
