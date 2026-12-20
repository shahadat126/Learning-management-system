
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";

function CreateCategory() {
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      await api.post("core/category/", {
        title: title,
      });

      alert("Category created successfully!");
      navigate("/admin/categories");

    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.detail ||
        "Unable to create category."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="card shadow-sm mx-auto" style={{ maxWidth: "600px" }}>
        <div className="card-body p-4">
          <h3 className="mb-4">Create Category</h3>

          {error && (
            <div className="alert alert-danger">{error}</div>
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
                placeholder="Enter category title"
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? "Creating..." : "Create Category"}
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

export default CreateCategory;
