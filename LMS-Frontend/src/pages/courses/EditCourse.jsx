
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
  const [isActive, setIsActive] = useState(true);
  const [banner, setBanner] = useState(null);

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
        setIsActive(course.is_active);

        setCategories(categoryResponse.data);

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
        <div className="alert alert-danger">{error}</div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="card shadow-sm">
        <div className="card-body p-4">

          <h2 className="mb-4">Edit Course</h2>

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

            <div className="mb-3">
              <label className="form-label">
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

            <div className="mb-3">
              <label className="form-label">
                Description
              </label>

              <textarea
                className="form-control"
                rows="4"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="row">

              <div className="col-md-6 mb-3">
                <label className="form-label">
                  Price
                </label>

                <input
                  type="number"
                  className="form-control"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">
                  Duration
                </label>

                <input
                  type="number"
                  className="form-control"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  required
                />
              </div>

            </div>

            <div className="mb-3">
              <label className="form-label">
                Category
              </label>

              <select
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
              >
                <option value="">Select Category</option>

                {categories.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-3">
              <label className="form-label">
                Course Banner
              </label>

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

            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving ? "Updating..." : "Update Course"}
            </button>

            <button
              type="button"
              className="btn btn-secondary ms-2"
              onClick={() => navigate(-1)}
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
