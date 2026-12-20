import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../../services/api";

function StudentLearning() {
  const { courseId } = useParams();

  const [lessons, setLessons] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [completedLessons, setCompletedLessons] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [enrollmentId, setEnrollmentId] = useState(null);
  const [progressPercentage, setProgressPercentage] = useState(0);
  const [savingProgress, setSavingProgress] = useState(false);

  // Fetch lessons and enrollment information
  useEffect(() => {
    fetchLessons();
  }, [courseId]);

  const fetchLessons = async () => {
    try {
      setLoading(true);
      setError("");

      // Reset previous course data
      setLessons([]);
      setCompletedLessons([]);
      setSelectedIndex(0);
      setEnrollmentId(null);
      setProgressPercentage(0);

      // Step 1: Fetch course lessons
      const lessonResponse = await api.get(`core/lesson/?courseId=${courseId}`);

      const lessonData = lessonResponse.data;
      setLessons(lessonData);

      // Step 2: Fetch student's enrollments
      const enrollmentResponse = await api.get("core/enrollment/");

      const enrollments = Array.isArray(enrollmentResponse.data)
        ? enrollmentResponse.data
        : enrollmentResponse.data.results || [];

      // Step 3: Find enrollment for current course
      const currentEnrollment = enrollments.find(
        (item) =>
          (Number(item.course) === Number(courseId) ||
            Number(item.course_details?.id) === Number(courseId)) &&
          item.is_active === true,
      );

      if (!currentEnrollment) {
        throw new Error("Course enrollment not found.");
      }

      setEnrollmentId(currentEnrollment.id);

      // Step 4: Restore saved progress
      // Step 4: Fetch actual completed lessons
      const progressResponse = await api.get(
        `core/lesson-progress/?courseId=${courseId}`,
      );

      const progressData = progressResponse.data;

      // Get completed lesson IDs
      const completedLessonIds = progressData
        .filter((item) => item.is_completed)
        .map((item) => item.lesson);

      setCompletedLessons(completedLessonIds);

      // Calculate actual course progress
      const savedProgress = lessonData.length
        ? Math.round((completedLessonIds.length / lessonData.length) * 100)
        : 0;

      setProgressPercentage(savedProgress);
    } catch (err) {
      console.error("Learning page error:", err);

      setError(
        err.response?.data?.detail ||
          err.message ||
          "Failed to load learning page.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Currently selected lesson
  const selectedLesson = lessons[selectedIndex];

  // Generate video URL
  const getVideoUrl = (video) => {
    if (!video) return "";

    if (video.startsWith("http")) {
      return video;
    }

    return `http://127.0.0.1:8000${video}`;
  };

  // Mark selected lesson as completed
  // Mark selected lesson as completed
const markAsCompleted = async () => {

    if (!selectedLesson || !enrollmentId || !lessons.length) {
        return;
    }

    if (completedLessons.includes(selectedLesson.id)) {
        return;
    }

    try {
        setSavingProgress(true);

        // Step 1: Save lesson completion in Django
        await api.post(
            "core/lesson-progress/",
            {
                enrollment: enrollmentId,
                lesson: selectedLesson.id
            }
        );

        // Step 2: Update completed lesson list
        const updatedCompletedLessons = [
            ...completedLessons,
            selectedLesson.id
        ];

        setCompletedLessons(updatedCompletedLessons);

        // Step 3: Calculate new course progress
        const newProgress = Math.round(
            (updatedCompletedLessons.length / lessons.length) * 100
        );

        setProgressPercentage(newProgress);

        // Step 4: Update overall enrollment progress
        try {

            const response = await api.patch(
                `core/enrollment/${enrollmentId}/`,
                {
                    progress: newProgress
                }
            );

            if (response.data.enrollment?.progress !== undefined) {
                setProgressPercentage(
                    response.data.enrollment.progress
                );
            }

        } catch (progressError) {

            console.error(
                "Course percentage update error:",
                progressError
            );

            alert(
                "Lesson completed, but course percentage update failed."
            );
        }

    } catch (err) {

        console.error("Lesson completion error:", err);

        alert(
            err.response?.data?.detail ||
            "Failed to complete lesson."
        );

    } finally {

        setSavingProgress(false);

    }
};

  // Previous lesson
  const goToPrevious = () => {
    if (selectedIndex > 0) {
      setSelectedIndex((previous) => previous - 1);
    }
  };

  // Next lesson
  const goToNext = () => {
    if (selectedIndex < lessons.length - 1) {
      setSelectedIndex((previous) => previous + 1);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="container py-5 text-center">
        <h5>Loading lessons...</h5>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">{error}</div>

        <Link to="/student/my-courses" className="btn btn-secondary">
          Back to My Courses
        </Link>
      </div>
    );
  }

  return (
    <div className="container-fluid py-4">
      <div className="row">
        {/* Lesson Sidebar */}
        <div className="col-md-4 col-lg-3 mb-4">
          <div className="card shadow-sm">
            <div className="card-header bg-primary text-white">
              <h5 className="mb-0">Course Lessons</h5>
            </div>

            {/* Course Progress */}
            <div className="card-body">
              <div className="d-flex justify-content-between mb-2">
                <small>Course Progress</small>

                <small>{progressPercentage}%</small>
              </div>

              <div className="progress mb-3">
                <div
                  className="progress-bar"
                  role="progressbar"
                  style={{
                    width: `${progressPercentage}%`,
                  }}
                  aria-valuenow={progressPercentage}
                  aria-valuemin="0"
                  aria-valuemax="100"
                ></div>
              </div>

              <small className="text-muted">
                {completedLessons.length} of {lessons.length} lessons completed
              </small>
            </div>

            {/* Lesson List */}
            <div className="list-group list-group-flush">
              {lessons.length === 0 ? (
                <div className="p-3 text-muted">No lessons available yet.</div>
              ) : (
                lessons.map((lesson, index) => (
                  <button
                    key={lesson.id}
                    type="button"
                    className={`list-group-item list-group-item-action ${
                      selectedIndex === index ? "active" : ""
                    }`}
                    onClick={() => setSelectedIndex(index)}
                  >
                    <div className="d-flex justify-content-between">
                      <span>
                        {index + 1}. {lesson.title}
                      </span>

                      {completedLessons.includes(lesson.id) && <span>✓</span>}
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Lesson Content */}
        <div className="col-md-8 col-lg-9">
          <div className="card shadow-sm">
            <div className="card-body">
              {selectedLesson ? (
                <>
                  <h3 className="mb-3">{selectedLesson.title}</h3>

                  <p className="text-muted">
                    {selectedLesson.description || "No description available."}
                  </p>

                  {/* Video Player */}
                  {selectedLesson.video ? (
                    <video
                      key={selectedLesson.id}
                      controls
                      className="w-100 rounded"
                      style={{
                        maxHeight: "500px",
                      }}
                    >
                      <source
                        src={getVideoUrl(selectedLesson.video)}
                        type="video/mp4"
                      />
                      Your browser does not support video.
                    </video>
                  ) : (
                    <div className="alert alert-info">No video available.</div>
                  )}

                  {/* Lesson Navigation */}
                  <div className="d-flex justify-content-between flex-wrap gap-2 mt-4">
                    {/* Previous Button */}
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={goToPrevious}
                      disabled={selectedIndex === 0}
                    >
                      ← Previous Lesson
                    </button>

                    {/* Mark as Completed Button */}
                    <button
                      type="button"
                      className="btn btn-success"
                      onClick={markAsCompleted}
                      disabled={
                        !selectedLesson ||
                        completedLessons.includes(selectedLesson.id) ||
                        savingProgress
                      }
                    >
                      {savingProgress
                        ? "Saving..."
                        : completedLessons.includes(selectedLesson.id)
                          ? "✓ Completed"
                          : "Mark as Completed"}
                    </button>

                    {/* Next Button */}
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={goToNext}
                      disabled={selectedIndex === lessons.length - 1}
                    >
                      Next Lesson →
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-center py-5">
                  <h4>No lessons available</h4>

                  <p className="text-muted">Please check again later.</p>
                </div>
              )}
            </div>
          </div>

          {/* Back to My Courses */}
          <div className="mt-3">
            <Link
              to="/student/my-courses"
              className="btn btn-outline-secondary"
            >
              Back to My Courses
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StudentLearning;
