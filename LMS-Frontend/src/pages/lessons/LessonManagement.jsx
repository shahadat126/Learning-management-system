
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";

function LessonManagement() {
  const { courseId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const courseTitle =
    location.state?.courseTitle || `Course #${courseId}`;

  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(location.state?.success || "");
  const [draggedId, setDraggedId] = useState(null);
  const [hasChanges, setHasChanges] = useState(false);

  const isAdmin = location.pathname.startsWith("/admin");

  const coursesUrl = isAdmin ? "/admin/courses" : "/teacher/courses";

  const createLessonUrl = isAdmin
    ? `/admin/courses/${courseId}/lessons/create`
    : `/teacher/courses/${courseId}/lessons/create`;

  // Fetch lessons of the selected course
  const fetchLessons = async () => {
    try {
      setLoading(true);
      setError("");
      

      const response = await api.get("core/lesson/", {
        params: { courseId },
      });

      const data = response.data.results ?? response.data;
      console.log("Selected Course ID:", courseId);
      console.log("Lesson API Response:", response.data);
      console.log("Lessons:", data);

      setLessons(data);
      setHasChanges(false);
    } catch (err) {
      console.error(
        "Lesson fetching error:",
        err.response?.data || err.message
      );

      setError(
        err.response?.data?.detail || "Unable to load lessons."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLessons();
  }, [courseId]);

  // Drag and Drop: Start dragging
  const handleDragStart = (lessonId) => {
    setDraggedId(lessonId);
  };

  // Drag and Drop: Allow dropping
  const handleDragOver = (e) => {
    e.preventDefault();
  };

  // Drag and Drop: Change lesson position
  const handleDrop = (targetId) => {
    if (draggedId === null || draggedId === targetId) {
      setDraggedId(null);
      return;
    }

    setLessons((previousLessons) => {
      const updatedLessons = [...previousLessons];

      const draggedIndex = updatedLessons.findIndex(
        (lesson) => lesson.id === draggedId
      );

      const targetIndex = updatedLessons.findIndex(
        (lesson) => lesson.id === targetId
      );

      if (draggedIndex === -1 || targetIndex === -1) {
        return previousLessons;
      }

      const [movedLesson] = updatedLessons.splice(draggedIndex, 1);

      updatedLessons.splice(targetIndex, 0, movedLesson);

      return updatedLessons;
    });

    setHasChanges(true);
    setSuccess("");
    setError("");
    setDraggedId(null);
  };

  // Save new lesson order to backend
  const handleSaveOrder = async () => {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const lessonIds = lessons.map((lesson) => lesson.id);

      const response = await api.post("core/lesson/reorder/", {
        courseId: Number(courseId),
        lesson_ids: lessonIds,
      });

      setHasChanges(false);
      setSuccess(
        response.data.message || "Lesson order updated successfully!"
      );

      // Reload lessons to confirm saved order
      await fetchLessons();
      setSuccess(
        response.data.message || "Lesson order updated successfully!"
      );
    } catch (err) {
      console.error(
        "Lesson reorder error:",
        err.response?.data || err.message
      );

      setError(
        err.response?.data?.detail ||
          "Unable to save lesson order. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Cancel unsaved changes
  const handleCancelChanges = () => {
    fetchLessons();
  };

  return (
    <div className="container-fluid px-3 px-lg-4 py-4">
      {/* Page Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">
            <i className="bi bi-list-ol text-primary me-2"></i>
            Lesson Management
          </h2>

          <p className="text-muted mb-0">
            Manage lessons and change their order using Drag & Drop.
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <Link to={coursesUrl} className="btn btn-outline-secondary">
            <i className="bi bi-arrow-left me-2"></i>
            Back to Courses
          </Link>

          <Link to={createLessonUrl} className="btn btn-primary">
            <i className="bi bi-plus-circle me-2"></i>
            Add New Lesson
          </Link>
        </div>
      </div>

      {/* Selected Course */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body d-flex align-items-center gap-3">
          <div
            className="bg-primary bg-opacity-10 text-primary rounded-3 d-flex align-items-center justify-content-center"
            style={{ width: "55px", height: "55px", flexShrink: 0 }}
          >
            <i className="bi bi-journal-bookmark fs-3"></i>
          </div>

          <div>
            <small className="text-muted">Selected Course</small>
            <h5 className="fw-bold mb-0">{courseTitle}</h5>
            <small className="text-muted">Course ID: {courseId}</small>
          </div>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="alert alert-danger">
          <i className="bi bi-exclamation-triangle me-2"></i>
          {error}
        </div>
      )}

      {success && (
        <div className="alert alert-success">
          <i className="bi bi-check-circle me-2"></i>
          {success}
        </div>
      )}

      {/* Lesson List */}
      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white py-3">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2">
            <div>
              <h5 className="fw-bold mb-1">
                <i className="bi bi-play-circle text-primary me-2"></i>
                Course Lessons
              </h5>
              <small className="text-muted">
                Drag a lesson up or down to change its position.
              </small>
            </div>

            <span className="badge bg-primary rounded-pill px-3 py-2">
              {lessons.length} Lessons
            </span>
          </div>
        </div>

        <div className="card-body p-3 p-md-4">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status" />
              <p className="text-muted mt-3 mb-0">
                Loading lessons...
              </p>
            </div>
          ) : lessons.length === 0 ? (
            <div className="text-center py-5">
              <i className="bi bi-camera-video display-4 text-muted"></i>
              <h5 className="mt-3">No Lessons Found</h5>
              <p className="text-muted">
                This course does not have any lessons yet.
              </p>
              <Link to={createLessonUrl} className="btn btn-primary">
                <i className="bi bi-plus-circle me-2"></i>
                Create First Lesson
              </Link>
            </div>
          ) : (
            <>
              <div className="d-flex flex-column gap-3">
                {lessons.map((lesson, index) => (
                  <div
                    key={lesson.id}
                    draggable
                    onDragStart={() => handleDragStart(lesson.id)}
                    onDragOver={handleDragOver}
                    onDrop={() => handleDrop(lesson.id)}
                    onDragEnd={() => setDraggedId(null)}
                    className={`card ${
                      draggedId === lesson.id
                        ? "border-primary bg-primary bg-opacity-10"
                        : "border"
                    }`}
                    style={{
                      cursor: "grab",
                      opacity: draggedId === lesson.id ? 0.5 : 1,
                      transition: "all 0.2s ease",
                    }}
                  >
                    <div className="card-body">
                      <div className="d-flex align-items-center gap-3">
                        {/* Drag Handle */}
                        <div
                          className="text-muted fs-4"
                          title="Drag to change order"
                        >
                          <i className="bi bi-grip-vertical"></i>
                        </div>

                        {/* Order Number */}
                        <div
                          className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fw-bold"
                          style={{
                            width: "42px",
                            height: "42px",
                            flexShrink: 0,
                          }}
                        >
                          {index + 1}
                        </div>

                        {/* Lesson Information */}
                        <div className="flex-grow-1">
                          <h6 className="fw-bold mb-1">
                            {lesson.title}
                          </h6>

                          <p className="text-muted small mb-1">
                            {lesson.description || "No description available."}
                          </p>

                          <small className="text-muted">
                            Lesson ID: {lesson.id}
                          </small>
                        </div>

                        {/* Video Icon */}
                        <div className="text-primary fs-3 d-none d-sm-block">
                          <i className="bi bi-play-circle"></i>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Save and Cancel Buttons */}
              <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mt-4">
                <small className="text-muted">
                  <i className="bi bi-info-circle me-1"></i>
                  Drag lessons to arrange their order.
                </small>

                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={handleCancelChanges}
                    disabled={!hasChanges || saving}
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    className="btn btn-success"
                    onClick={handleSaveOrder}
                    disabled={!hasChanges || saving}
                  >
                    {saving ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Saving...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-save me-2"></i>
                        Save Lesson Order
                      </>
                    )}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default LessonManagement;
