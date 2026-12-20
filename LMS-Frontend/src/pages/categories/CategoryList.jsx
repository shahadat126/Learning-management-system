
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

function CategoryList() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch Category List
  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("core/category/");

      setCategories(
        response.data.results || response.data
      );

    } catch (err) {
      console.error("Category fetching error:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to load categories."
      );

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Delete Category
  const handleDelete = async (categoryId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this category?"
    );

    if (!confirmDelete) {
      return;
    }

    try {
      await api.delete(`core/category/${categoryId}/`);

      setCategories((previousCategories) =>
        previousCategories.filter(
          (category) => category.id !== categoryId
        )
      );

      alert("Category deleted successfully!");

    } catch (err) {
      console.error("Category deletion error:", err);

      alert(
        err.response?.data?.detail ||
        "Unable to delete category."
      );
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        Loading categories...
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">
          {error}
        </div>

        <button
          className="btn btn-primary"
          onClick={fetchCategories}
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="container py-5">

      {/* Page Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">

        <h2>Category Management</h2>

        <Link
          to="/admin/categories/create"
          className="btn btn-primary"
        >
          + Create Category
        </Link>

      </div>

      {/* Category Table */}
      <div className="card shadow-sm">

        <div className="card-body">

          <div className="table-responsive">

            <table className="table table-bordered table-hover align-middle">

              <thead className="table-light">
                <tr>
                  <th>ID</th>
                  <th>Category Title</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {categories.length > 0 ? (

                  categories.map((category) => (

                    <tr key={category.id}>

                      <td>{category.id}</td>

                      <td>{category.title}</td>

                      <td>

                        <Link
                          to={`/admin/categories/edit/${category.id}`}
                          className="btn btn-warning btn-sm"
                        >
                          Edit
                        </Link>

                        <button
                          className="btn btn-danger btn-sm ms-2"
                          onClick={() =>
                            handleDelete(category.id)
                          }
                        >
                          Delete
                        </button>

                      </td>

                    </tr>

                  ))

                ) : (

                  <tr>
                    <td colSpan="3" className="text-center">
                      No categories found.
                    </td>
                  </tr>

                )}

              </tbody>

            </table>

          </div>

        </div>

      </div>

    </div>
  );
}

export default CategoryList;
