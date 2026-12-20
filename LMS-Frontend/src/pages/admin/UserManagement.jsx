
import { useEffect, useState } from "react";
import api from "../../services/api";

function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterRole, setFilterRole] = useState("all");

  // Fetch all users
  const fetchUsers = async () => {
    try {
      setLoading(true);

      const response = await api.get("users/");

      setUsers(response.data);
      setError("");
    } catch (err) {
      console.error("Failed to fetch users:", err);
      setError("Failed to load users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Update user
  
const updateUser = async (userId, updatedData) => {
  try {
    const response = await api.patch(
      `users/manage/${userId}/`,
      updatedData
    );

    console.log("User updated:", response.data);

    // Update the user immediately in React state
    setUsers((previousUsers) =>
      previousUsers.map((user) =>
        user.id === userId
          ? { ...user, ...response.data }
          : user
      )
    );

    alert("User updated successfully!");

  } catch (err) {
    console.error(
      "Update error:",
      err.response?.data || err.message
    );

    alert(
      err.response?.data?.detail ||
      "Failed to update user."
    );
  }
};


  // Delete user
  
const deleteUser = async (userId, username) => {
  const confirmDelete = window.confirm(
    `Are you sure you want to delete ${username}?`
  );

  if (!confirmDelete) return;

  try {
    const response = await api.delete(`users/manage/${userId}/`);

    console.log("Delete response:", response.data);

    alert("User deleted successfully!");

    await fetchUsers();

  } catch (err) {
    console.error("Delete error:", err.response?.data || err.message);

    alert(
      err.response?.data?.detail ||
      err.response?.data?.message ||
      "Failed to delete user."
    );
  }
};


  // Filter users
  const filteredUsers =
    filterRole === "all"
      ? users
      : users.filter((user) => user.role === filterRole);

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary"></div>
        <p className="mt-2">Loading users...</p>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>User Management</h2>
          <p className="text-muted">Manage all LMS users</p>
        </div>

        <button
          className="btn btn-outline-primary"
          onClick={fetchUsers}
        >
          <i className="bi bi-arrow-clockwise me-2"></i>
          Refresh
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {/* Summary */}
      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card shadow-sm p-3">
            <h6>Total Users</h6>
            <h3>{users.length}</h3>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow-sm p-3">
            <h6>Teachers</h6>
            <h3>
              {users.filter((user) => user.role === "teacher").length}
            </h3>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow-sm p-3">
            <h6>Students</h6>
            <h3>
              {users.filter((user) => user.role === "student").length}
            </h3>
          </div>
        </div>
      </div>

      {/* Role Filter */}
      <div className="mb-3" style={{ maxWidth: "250px" }}>
        <label className="form-label">Filter by Role</label>

        <select
          className="form-select"
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
        >
          <option value="all">All Users</option>
          <option value="admin">Admin</option>
          <option value="teacher">Teacher</option>
          <option value="student">Student</option>
        </select>
      </div>

      {/* User Table */}
      <div className="card shadow-sm">
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead className="table-light">
                <tr>
                  <th>ID</th>
                  <th>Username</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Mobile</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="text-center py-4">
                      No users found.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr key={user.id}>
                      <td>{user.id}</td>
                      <td>{user.username}</td>
                      <td>
                        {user.first_name} {user.last_name}
                      </td>
                      <td>{user.email}</td>
                      <td>{user.mobile_no}</td>

                      <td>
                        <select
                          className="form-select form-select-sm"
                          value={user.role}
                          disabled={user.role === "admin"}
                          onChange={(e) =>
                            updateUser(user.id, {
                              role: e.target.value,
                            })
                          }
                        >
                          <option value="student">Student</option>
                          <option value="teacher">Teacher</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>

                      <td>
                        <span
                          className={`badge ${
                            user.is_active
                              ? "bg-success"
                              : "bg-secondary"
                          }`}
                        >
                          {user.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td>
                        <div className="d-flex gap-2">
                          <button
                            className={`btn btn-sm ${
                              user.is_active
                                ? "btn-warning"
                                : "btn-success"
                            }`}
                            disabled={user.role === "admin"}
                            onClick={() =>
                              updateUser(user.id, {
                                is_active: !user.is_active,
                              })
                            }
                          >
                            {user.is_active ? "Deactivate" : "Activate"}
                          </button>

                          <button
                            className="btn btn-sm btn-danger"
                            disabled={user.role === "admin"}
                            onClick={() =>
                              deleteUser(user.id, user.username)
                            }
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UserManagement;
