import { useState } from "react";
import { Link, useNavigate, useParams, useLocation } from "react-router-dom";
import api from "../../services/api";

function CreateLesson() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const isAdmin = location.pathname.startsWith("/admin");

  const lessonManagementUrl = isAdmin
    ? `/admin/courses/${courseId}/lessons`
    : `/teacher/courses/${courseId}/lessons`;

  const courseTitle = location.state?.courseTitle || `Course #${courseId}`;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [video, setVideo] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!title.trim()) {
      setError("Please enter a lesson title.");
      return;
    }

    if (!video) {
      setError("Please select a lesson video.");
      return;
    }

    const formData = new FormData();

    formData.append("title", title.trim());
    formData.append("description", description);
    formData.append("video", video);

    // Backend serializer requires the course field
    formData.append("course", courseId);

    try {
      setLoading(true);

      await api.post(`core/lesson/?courseId=${courseId}`, formData);

      navigate(lessonManagementUrl, {
        state: {
          courseTitle: courseTitle,
          success: "Lesson created successfully!",
        },
        replace: true,
      });
    } catch (err) {
      console.error(
        "Lesson creation error:",
        err.response?.data || err.message,
      );

      const responseData = err.response?.data;

      if (responseData && typeof responseData === "object") {
        const messages = Object.entries(responseData)
          .map(([field, messages]) => {
            const messageText = Array.isArray(messages)
              ? messages.join(", ")
              : String(messages);

            return `${field}: ${messageText}`;
          })
          .join(" | ");

        setError(messages || "Unable to create lesson.");
      } else {
        setError("Unable to create lesson. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-4">
      {/* Page Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">
            <i className="bi bi-play-circle text-primary me-2"></i>
            Create New Lesson
          </h2>

          <p className="text-muted mb-0">
            Add a new video lesson to your course.
          </p>
        </div>

        <Link
          to={
            location.pathname.startsWith("/admin")
              ? "/admin/courses"
              : "/teacher/courses"
          }
          className="btn btn-outline-secondary"
        >
          <i className="bi bi-arrow-left me-2"></i>
          Back to Courses
        </Link>
      </div>

      {/* Create Lesson Card */}
      <div className="row justify-content-center">
        <div className="col-12 col-lg-9 col-xl-8">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white py-3">
              <h5 className="fw-bold mb-0">Lesson Information</h5>
            </div>

            <div className="card-body p-4">
              {/* Selected Course */}
              <div className="alert alert-primary d-flex align-items-center gap-3">
                <i className="bi bi-journal-bookmark fs-3"></i>

                <div>
                  <small className="d-block">Selected Course</small>

                  <strong>{courseTitle}</strong>

                  <small className="d-block">Course ID: {courseId}</small>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="alert alert-danger">
                  <i className="bi bi-exclamation-triangle me-2"></i>
                  {error}
                </div>
              )}

              {/* Success Message */}
              {success && (
                <div className="alert alert-success">
                  <i className="bi bi-check-circle me-2"></i>
                  {success}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                {/* Lesson Title */}
                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Lesson Title <span className="text-danger">*</span>
                  </label>

                  <input
                    type="text"
                    className="form-control form-control-lg"
                    placeholder="Enter lesson title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                {/* Description */}
                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Lesson Description
                  </label>

                  <textarea
                    className="form-control"
                    rows="5"
                    placeholder="Write lesson description..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                {/* Video Upload */}
                <div className="mb-4">
                  <label className="form-label fw-semibold">
                    Upload Lesson Video <span className="text-danger">*</span>
                  </label>

                  <input
                    type="file"
                    className="form-control"
                    accept="video/*"
                    onChange={(e) => setVideo(e.target.files[0] || null)}
                    required
                  />

                  <small className="text-muted">
                    Select a video file from your computer.
                  </small>

                  {video && (
                    <div className="mt-2 text-success">
                      <i className="bi bi-file-earmark-play me-2"></i>
                      Selected: {video.name}
                    </div>
                  )}
                </div>

                {/* Submit Button */}
                <div className="d-flex flex-column flex-sm-row gap-2">
                  <button
                    type="submit"
                    className="btn btn-primary px-4 py-2"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Creating Lesson...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-plus-circle me-2"></i>
                        Create Lesson
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    className="btn btn-outline-secondary px-4 py-2"
                    onClick={() => navigate(-1)}
                    disabled={loading}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CreateLesson;
