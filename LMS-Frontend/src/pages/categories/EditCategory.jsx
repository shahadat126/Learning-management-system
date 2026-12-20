
import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";

function EditCategory() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Fetch existing category
  useEffect(() => {
    const fetchCategory = async () => {
      try {
        const response = await api.get(`core/category/${id}/`);

        setTitle(response.data.title);

      } catch (err) {
        console.error("Category fetching error:", err);

        setError(
          err.response?.data?.detail ||
          "Unable to load category."
        );

      } finally {
        setLoading(false);
      }
    };

    fetchCategory();
  }, [id]);

  // Update category
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      await api.patch(`core/category/${id}/`, {
        title: title,
      });

      alert("Category updated successfully!");

      navigate("/admin/categories");

    } catch (err) {
      console.error("Category update error:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to update category."
      );

    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        Loading category...
      </div>
    );
  }

  return (
    <div className="container py-5">

      <div
        className="card shadow-sm mx-auto"
        style={{ maxWidth: "600px" }}
      >

        <div className="card-body p-4">

          <h3 className="mb-4">Edit Category</h3>

          {error && (
            <div className="alert alert-danger">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            <div className="mb-3">

              <label className="form-label">
                Category Title
              </label>

              <input
                type="text"
                className="form-control"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />

            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving ? "Updating..." : "Update Category"}
            </button>

            <Link
              to="/admin/categories"
              className="btn btn-secondary ms-2"
            >
              Cancel
            </Link>

          </form>

        </div>

      </div>

    </div>
  );
}

export default EditCategory;
