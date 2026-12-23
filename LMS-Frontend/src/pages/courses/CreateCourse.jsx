
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

function CreateCourse() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const isAdmin = user?.role === "admin";

  // Form states
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [duration, setDuration] = useState("");
  const [category, setCategory] = useState("");
  const [courseType, setCourseType] = useState("online");
  const [banner, setBanner] = useState(null);
  const [isActive, setIsActive] = useState(true);

  // Instructor state (Admin only)
  const [instructor, setInstructor] = useState("");
  const [teachers, setTeachers] = useState([]);

  // Other states
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get("core/category/");
        const data = response.data;

        setCategories(
          Array.isArray(data) ? data : data.results || []
        );
      } catch (err) {
        setError("Unable to load categories.");
      }
    };

    fetchCategories();
  }, []);

  // Load teachers (Admin only)
  useEffect(() => {
    if (!isAdmin) return;

    const fetchTeachers = async () => {
      try {
        const response = await api.get("users/");
        const data = response.data;

        const users = Array.isArray(data)
          ? data
          : data.results || [];

        const teacherList = users.filter(
          (item) => item.role === "teacher"
        );

        setTeachers(teacherList);
      } catch (err) {
        setError("Unable to load teachers.");
      }
    };

    fetchTeachers();
  }, [isAdmin]);

  // Submit course form
  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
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

    if (banner) {
      formData.append("banner", banner);
    }

    // Admin must select an instructor
    if (isAdmin) {
      if (!instructor) {
        setError("Please select a teacher.");
        setLoading(false);
        return;
      }

      formData.append("instructor", instructor);
    }

    try {
      await api.post("core/course/", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setSuccess("Course created successfully!");

      // Reset form
      setTitle("");
      setDescription("");
      setPrice("");
      setDuration("");
      setCategory("");
      setCourseType("online");
      setBanner(null);
      setIsActive(true);
      setInstructor("");

      e.target.reset();

      setTimeout(() => {
        navigate(
          isAdmin ? "/admin/courses" : "/teacher/courses",
          { replace: true }
        );
      }, 1000);

    } catch (err) {
      setError(
        JSON.stringify(
          err.response?.data || "Course creation failed."
        )
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="card shadow-sm border-0">

        <div className="card-header bg-primary text-white py-3">
          <h4 className="mb-0">
            <i className="bi bi-plus-circle me-2"></i>
            Create New Course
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
                placeholder="Enter course title"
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
                placeholder="Enter course description"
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
                Select whether this course will be online or classroom-based.
              </small>
            </div>

            {/* Price */}
            <div className="mb-3">
              <label className="form-label fw-semibold">
                Price
              </label>

              <input
                type="number"
                step="any"
                min="0"
                className="form-control"
                placeholder="Enter course price"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </div>

            {/* Duration */}
            <div className="mb-3">
              <label className="form-label fw-semibold">
                Duration
              </label>

              <input
                type="number"
                step="any"
                min="0"
                className="form-control"
                placeholder="Enter duration"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                required
              />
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

            {/* Instructor - Admin Only */}
            {isAdmin && (
              <div className="mb-3">
                <label className="form-label fw-semibold">
                  Select Instructor
                </label>

                <select
                  className="form-select"
                  value={instructor}
                  onChange={(e) => setInstructor(e.target.value)}
                  required
                >
                  <option value="">
                    Select a Teacher
                  </option>

                  {teachers.map((teacher) => (
                    <option key={teacher.id} value={teacher.id}>
                      {teacher.first_name || teacher.last_name
                        ? `${teacher.first_name} ${teacher.last_name} (${teacher.username})`
                        : teacher.username}
                    </option>
                  ))}
                </select>

                {teachers.length === 0 && (
                  <small className="text-muted">
                    No teachers available.
                  </small>
                )}
              </div>
            )}

            {/* Teacher Information */}
            {!isAdmin && user?.role === "teacher" && (
              <div className="alert alert-info">
                <i className="bi bi-info-circle me-2"></i>
                You will automatically be assigned as the instructor
                of this course.
              </div>
            )}

            {/* Course Banner */}
            <div className="mb-3">
              <label className="form-label fw-semibold">
                Course Banner
              </label>

              <input
                type="file"
                className="form-control"
                accept="image/*"
                onChange={(e) =>
                  setBanner(e.target.files[0] || null)
                }
                required
              />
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

            {/* Submit */}
            <button
              type="submit"
              className="btn btn-primary px-4"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2"></span>
                  Creating...
                </>
              ) : (
                <>
                  <i className="bi bi-plus-circle me-2"></i>
                  Create Course
                </>
              )}
            </button>

          </form>
        </div>
      </div>
    </div>
  );
}

export default CreateCourse;
