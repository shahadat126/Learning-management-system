
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../services/api";

function EditCourse() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Form states
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [duration, setDuration] = useState("");
  const [category, setCategory] = useState("");
  const [courseType, setCourseType] = useState("online");
  const [isActive, setIsActive] = useState(true);
  const [banner, setBanner] = useState(null);
  const [currentBanner, setCurrentBanner] = useState("");

  // Other states
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch course and categories
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [courseResponse, categoryResponse] =
          await Promise.all([
            api.get(`core/course/${id}/`),
            api.get("core/category/"),
          ]);

        const course = courseResponse.data;

        setTitle(course.title || "");
        setDescription(course.description || "");
        setPrice(course.price ?? "");
        setDuration(course.duration ?? "");
        setCategory(String(course.category));
        setCourseType(course.course_type || "online");
        setIsActive(course.is_active);
        setCurrentBanner(course.banner || "");

        const categoryData = categoryResponse.data;
        setCategories(
          Array.isArray(categoryData)
            ? categoryData
            : categoryData.results || []
        );

      } catch (err) {
        console.error("Course loading error:", err);

        setError(
          err.response?.data?.detail ||
          "Unable to load course."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  // Update course
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const formData = new FormData();

      formData.append("title", title);
      formData.append("description", description);
      formData.append("price", price);
      formData.append("duration", duration);
      formData.append("category", category);
      formData.append("course_type", courseType);
      formData.append("is_active", isActive);

      // Upload new banner only if selected
      if (banner) {
        formData.append("banner", banner);
      }

      await api.patch(
        `core/course/${id}/`,
        formData
      );

      setSuccess("Course updated successfully!");

      setTimeout(() => {
        navigate(
          window.location.pathname.startsWith("/admin")
            ? "/admin/courses"
            : "/teacher/courses"
        );
      }, 1000);

    } catch (err) {
      console.error("Course update error:", err);

      setError(
        err.response?.data?.detail ||
        JSON.stringify(err.response?.data) ||
        "Unable to update course."
      );

    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        Loading course...
      </div>
    );
  }

  if (error && !title) {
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
      <div className="card shadow-sm border-0">

        <div className="card-header bg-primary text-white py-3">
          <h4 className="mb-0">
            <i className="bi bi-pencil-square me-2"></i>
            Edit Course
          </h4>
        </div>

        <div className="card-body p-4">

          {error && (
            <div className="alert alert-danger">
              {error}
            </div>
          )}

          {success && (
            <div className="alert alert-success">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            {/* Course Title */}
            <div className="mb-3">
              <label className="form-label fw-semibold">
                Course Title
              </label>

              <input
                type="text"
                className="form-control"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            {/* Description */}
            <div className="mb-3">
              <label className="form-label fw-semibold">
                Description
              </label>

              <textarea
                className="form-control"
                rows="4"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            {/* Course Type */}
            <div className="mb-3">
              <label className="form-label fw-semibold">
                Course Type
              </label>

              <select
                className="form-select"
                value={courseType}
                onChange={(e) => setCourseType(e.target.value)}
                required
              >
                <option value="online">
                  Online Course
                </option>

                <option value="offline">
                  Offline Course
                </option>
              </select>

              <small className="text-muted">
                Select Online or Offline for this course.
              </small>
            </div>

            {/* Price and Duration */}
            <div className="row">

              <div className="col-md-6 mb-3">
                <label className="form-label fw-semibold">
                  Price
                </label>

                <input
                  type="number"
                  step="any"
                  min="0"
                  className="form-control"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label fw-semibold">
                  Duration
                </label>

                <input
                  type="number"
                  step="any"
                  min="0"
                  className="form-control"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  required
                />
              </div>

            </div>

            {/* Category */}
            <div className="mb-3">
              <label className="form-label fw-semibold">
                Category
              </label>

              <select
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
              >
                <option value="">
                  Select Category
                </option>

                {categories.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Course Banner */}
            <div className="mb-3">
              <label className="form-label fw-semibold">
                Course Banner
              </label>

              {currentBanner && (
                <div className="mb-2">
                  <img
                    src={currentBanner}
                    alt="Current course banner"
                    style={{
                      width: "180px",
                      height: "100px",
                      objectFit: "cover",
                      borderRadius: "8px",
                    }}
                  />
                </div>
              )}

              <input
                type="file"
                className="form-control"
                accept="image/*"
                onChange={(e) =>
                  setBanner(e.target.files[0] || null)
                }
              />

              <small className="text-muted">
                Leave empty to keep the existing banner.
              </small>
            </div>

            {/* Active Course */}
            <div className="form-check mb-4">
              <input
                type="checkbox"
                className="form-check-input"
                id="isActive"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />

              <label
                className="form-check-label"
                htmlFor="isActive"
              >
                Active Course
              </label>
            </div>

            {/* Buttons */}
            <button
              type="submit"
              className="btn btn-primary px-4"
              disabled={saving}
            >
              {saving ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2"></span>
                  Updating...
                </>
              ) : (
                <>
                  <i className="bi bi-check-circle me-2"></i>
                  Update Course
                </>
              )}
            </button>

            <button
              type="button"
              className="btn btn-secondary ms-2"
              onClick={() => navigate(-1)}
              disabled={saving}
            >
              Cancel
            </button>

          </form>

        </div>
      </div>
    </div>
  );
}

export default EditCourse;
