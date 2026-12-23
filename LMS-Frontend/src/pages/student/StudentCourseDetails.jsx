
import { useEffect, useState } from "react";
import {
  Link,
  useParams,
  useNavigate,
  useLocation,
} from "react-router-dom";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

function StudentCourseDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  // =====================================
  // COURSE STATES
  // =====================================

  const [course, setCourse] = useState(null);
  const [categoryName, setCategoryName] = useState("N/A");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =====================================
  // MODULE STATES
  // =====================================

  const [modules, setModules] = useState([]);
  const [moduleLoading, setModuleLoading] = useState(true);
  const [moduleError, setModuleError] = useState("");

  const [showModuleForm, setShowModuleForm] = useState(false);
  const [moduleTitle, setModuleTitle] = useState("");
  const [moduleDescription, setModuleDescription] = useState("");
  const [creatingModule, setCreatingModule] = useState(false);
  const [moduleCreateError, setModuleCreateError] = useState("");

  const [editingModuleId, setEditingModuleId] = useState(null);
  const [editModuleTitle, setEditModuleTitle] = useState("");
  const [editModuleDescription, setEditModuleDescription] = useState("");
  const [updatingModule, setUpdatingModule] = useState(false);
  const [editModuleError, setEditModuleError] = useState("");

  const [deletingModuleId, setDeletingModuleId] = useState(null);
  const [moduleSuccess, setModuleSuccess] = useState("");

  // =====================================
  // TOPIC STATES
  // =====================================

  const [lessons, setLessons] = useState([]);
  const [lessonLoading, setLessonLoading] = useState(true);
  const [lessonError, setLessonError] = useState("");

  const [showTopicFormFor, setShowTopicFormFor] = useState(null);
  const [topicTitle, setTopicTitle] = useState("");
  const [topicDescription, setTopicDescription] = useState("");
  const [selectedModuleId, setSelectedModuleId] = useState("");
  const [creatingTopic, setCreatingTopic] = useState(false);
  const [topicError, setTopicError] = useState("");
  const [topicSuccess, setTopicSuccess] = useState("");

  const [editingTopicId, setEditingTopicId] = useState(null);
  const [editedTopicTitle, setEditedTopicTitle] = useState("");
  const [editedModuleId, setEditedModuleId] = useState("");
  const [updatingTopic, setUpdatingTopic] = useState(false);
  const [editTopicError, setEditTopicError] = useState("");

  const [deletingTopicId, setDeletingTopicId] = useState(null);

  // =====================================
  // DRAG AND DROP STATES
  // =====================================

  const [draggedTopicId, setDraggedTopicId] = useState(null);
  const [reorderingTopics, setReorderingTopics] = useState(false);
  const [reorderError, setReorderError] = useState("");

  // =====================================
  // ENROLLMENT STATES
  // =====================================

  const [enrolling, setEnrolling] = useState(false);
  const [enrollmentMessage, setEnrollmentMessage] = useState("");
  const [enrollmentError, setEnrollmentError] = useState("");
  const [enrollmentId, setEnrollmentId] = useState(null);

  // =====================================
  // PERMISSIONS
  // =====================================

  const canManageModules =
    user && ["admin", "teacher"].includes(user.role);

  const canDragTopics =
    Boolean(canManageModules) &&
    !reorderingTopics &&
    !lessonLoading &&
    !updatingTopic &&
    deletingTopicId === null;

  // =====================================
  // HELPER FUNCTIONS
  // =====================================

  const getLessonModuleId = (lesson) =>
    lesson.module_id ?? lesson.module?.id ?? lesson.module;

  const getModuleLessons = (moduleId) =>
    lessons
      .filter(
        (lesson) =>
          String(getLessonModuleId(lesson)) === String(moduleId)
      )
      .sort(
        (a, b) =>
          Number(a.order || 0) - Number(b.order || 0) ||
          Number(a.id) - Number(b.id)
      );

  // =====================================
  // FETCH MODULES
  // =====================================

  const fetchModules = async () => {
    try {
      setModuleLoading(true);
      setModuleError("");

      const response = await api.get("core/course-module/", {
        params: { courseId: id },
      });

      setModules(
        Array.isArray(response.data)
          ? response.data
          : response.data.results || []
      );
    } catch (error) {
      console.error("Module fetch error:", error);

      setModuleError(
        error.response?.data?.detail ||
          "Unable to load course modules."
      );
    } finally {
      setModuleLoading(false);
    }
  };

  // =====================================
  // FETCH TOPICS
  // =====================================

  const fetchCourseLessons = async () => {
    try {
      setLessonLoading(true);
      setLessonError("");

      const response = await api.get("core/lesson/", {
        params: { courseId: id },
      });

      setLessons(
        Array.isArray(response.data)
          ? response.data
          : response.data.results || []
      );
    } catch (error) {
      console.error("Lesson fetch error:", error);

      setLessonError(
        error.response?.data?.detail ||
          "Unable to load course topics."
      );
    } finally {
      setLessonLoading(false);
    }
  };

  // =====================================
  // FETCH COURSE DETAILS
  // =====================================

  useEffect(() => {
    let cancelled = false;

    const loadCourse = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`core/course/${id}/`);

        if (cancelled) return;

        const courseData = response.data;
        setCourse(courseData);

        try {
          const categoryResponse = await api.get("core/category/");

          if (cancelled) return;

          const categoryData = Array.isArray(categoryResponse.data)
            ? categoryResponse.data
            : categoryResponse.data.results || [];

          const categoryId =
            typeof courseData.category === "object"
              ? courseData.category?.id
              : courseData.category;

          const category = categoryData.find(
            (item) => String(item.id) === String(categoryId)
          );

          setCategoryName(category?.title || "N/A");
        } catch (categoryError) {
          console.error("Category fetch error:", categoryError);

          if (!cancelled) {
            setCategoryName("N/A");
          }
        }
      } catch (error) {
        console.error("Course details error:", error);

        if (!cancelled) {
          setError(
            error.response?.data?.detail ||
              "Unable to load course details."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadCourse();
    fetchModules();
    fetchCourseLessons();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // =====================================
  // CREATE MODULE
  // =====================================

  const handleCreateModule = async (e) => {
    e.preventDefault();

    setModuleCreateError("");
    setModuleSuccess("");

    if (!moduleTitle.trim()) {
      setModuleCreateError("Module title is required.");
      return;
    }

    try {
      setCreatingModule(true);

      await api.post("core/course-module/", {
        course: Number(id),
        title: moduleTitle.trim(),
        description: moduleDescription.trim(),
        is_active: true,
      });

      setModuleTitle("");
      setModuleDescription("");
      setShowModuleForm(false);

      setModuleSuccess("Module created successfully!");

      await fetchModules();
    } catch (error) {
      console.error("Create module error:", error.response?.data);

      setModuleCreateError(
        error.response?.data?.detail ||
          error.response?.data?.title?.[0] ||
          "Unable to create module."
      );
    } finally {
      setCreatingModule(false);
    }
  };

  // =====================================
  // EDIT MODULE
  // =====================================

  const handleEditModule = (module) => {
    setEditingModuleId(module.id);
    setEditModuleTitle(module.title);
    setEditModuleDescription(module.description || "");

    setEditModuleError("");
    setModuleSuccess("");
    setShowTopicFormFor(null);
    setTopicError("");
  };

  // =====================================
  // UPDATE MODULE
  // =====================================

  const handleUpdateModule = async (e, moduleId) => {
    e.preventDefault();

    if (!editModuleTitle.trim()) {
      setEditModuleError("Module title is required.");
      return;
    }

    try {
      setUpdatingModule(true);
      setEditModuleError("");
      setModuleSuccess("");

      await api.patch(`core/course-module/${moduleId}/`, {
        title: editModuleTitle.trim(),
        description: editModuleDescription.trim(),
      });

      setEditingModuleId(null);
      setEditModuleTitle("");
      setEditModuleDescription("");

      setModuleSuccess("Module updated successfully!");

      await fetchModules();
    } catch (error) {
      console.error("Update module error:", error.response?.data);

      const errorData = error.response?.data;

      setEditModuleError(
        errorData?.detail ||
          errorData?.title?.[0] ||
          "Unable to update module."
      );
    } finally {
      setUpdatingModule(false);
    }
  };

  // =====================================
  // DELETE MODULE
  // =====================================

  const handleDeleteModule = async (module) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${module.title}"?\n\nTopics under this module may also be deleted.`
    );

    if (!confirmed) return;

    try {
      setDeletingModuleId(module.id);
      setModuleError("");
      setModuleSuccess("");

      await api.delete(`core/course-module/${module.id}/`);

      if (editingModuleId === module.id) {
        setEditingModuleId(null);
      }

      if (showTopicFormFor === module.id) {
        setShowTopicFormFor(null);
      }

      setModuleSuccess("Module deleted successfully!");

      await Promise.all([
        fetchModules(),
        fetchCourseLessons(),
      ]);
    } catch (error) {
      console.error("Delete module error:", error.response?.data);

      setModuleError(
        error.response?.data?.detail ||
          "Unable to delete module."
      );
    } finally {
      setDeletingModuleId(null);
    }
  };

  // =====================================
  // CREATE TOPIC
  // =====================================

  const handleCreateTopic = async (e) => {
    e.preventDefault();

    setTopicError("");
    setTopicSuccess("");

    if (!topicTitle.trim()) {
      setTopicError("Topic title is required.");
      return;
    }

    if (!selectedModuleId) {
      setTopicError("Please select a module.");
      return;
    }

    try {
      setCreatingTopic(true);

      await api.post(
        "core/lesson/",
        {
          course: Number(id),
          module: Number(selectedModuleId),
          title: topicTitle.trim(),
          is_active: true,
        },
        {
          params: { courseId: id },
        }
      );

      setTopicTitle("");
      setTopicDescription("");
      setSelectedModuleId("");
      setShowTopicFormFor(null);

      setTopicSuccess("Topic created successfully!");

      await fetchCourseLessons();
    } catch (error) {
      console.error("Create topic error:", error.response?.data);

      const errorData = error.response?.data;

      setTopicError(
        errorData?.module?.[0] ||
          errorData?.title?.[0] ||
          errorData?.detail ||
          "Unable to create topic. Please try again."
      );
    } finally {
      setCreatingTopic(false);
    }
  };

  // =====================================
  // OPEN EDIT TOPIC FORM
  // =====================================

  const handleEditTopic = (lesson) => {
    setEditingTopicId(lesson.id);
    setEditedTopicTitle(lesson.title || "");
    setEditedModuleId(String(getLessonModuleId(lesson) || ""));
    setEditTopicError("");
    setTopicSuccess("");
  };

  // =====================================
  // UPDATE TOPIC
  // =====================================

  const handleUpdateTopic = async (e) => {
    e.preventDefault();

    setEditTopicError("");
    setTopicSuccess("");

    if (!editedTopicTitle.trim()) {
      setEditTopicError("Topic title is required.");
      return;
    }

    if (!editedModuleId) {
      setEditTopicError("Please select a module.");
      return;
    }

    try {
      setUpdatingTopic(true);

      await api.patch(`core/lesson/${editingTopicId}/`, {
        title: editedTopicTitle.trim(),
        module: Number(editedModuleId),
        is_active: true,
      });

      setEditingTopicId(null);
      setEditedTopicTitle("");
      setEditedModuleId("");

      setTopicSuccess("Topic updated successfully!");

      await fetchCourseLessons();
    } catch (error) {
      console.error("Update topic error:", error.response?.data);

      const errorData = error.response?.data;

      setEditTopicError(
        errorData?.module?.[0] ||
          errorData?.title?.[0] ||
          errorData?.course?.[0] ||
          errorData?.detail ||
          "Unable to update topic. Please try again."
      );
    } finally {
      setUpdatingTopic(false);
    }
  };

  // =====================================
  // DELETE TOPIC
  // =====================================

  const handleDeleteTopic = async (lesson) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete the topic "${lesson.title}"?\n\nThis action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeletingTopicId(lesson.id);
      setLessonError("");
      setTopicSuccess("");

      await api.delete(`core/lesson/${lesson.id}/`);

      if (editingTopicId === lesson.id) {
        setEditingTopicId(null);
      }

      setTopicSuccess("Topic deleted successfully!");

      await fetchCourseLessons();
    } catch (error) {
      console.error("Delete topic error:", error.response?.data);

      setLessonError(
        error.response?.data?.detail ||
          "Unable to delete topic. Please try again."
      );
    } finally {
      setDeletingTopicId(null);
    }
  };

  // =====================================
  // DRAG START
  // =====================================

  const handleTopicDragStart = (e, lesson) => {
    if (!canDragTopics) {
      e.preventDefault();
      return;
    }

    setDraggedTopicId(lesson.id);

    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(lesson.id));
  };

  // =====================================
  // DRAG OVER
  // =====================================

  const handleTopicDragOver = (e) => {
    if (!canDragTopics || draggedTopicId === null) return;

    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  // =====================================
  // DRAG END
  // =====================================

  const handleTopicDragEnd = () => {
    setDraggedTopicId(null);
  };

  // =====================================
  // REORDER TOPICS
  // =====================================

  
const handleTopicDrop = async (
  e,
  targetModuleId,
  targetTopicId = null
) => {
  e.preventDefault();
  e.stopPropagation();

  if (!canManageModules || reorderingTopics) return;

  const draggedId = Number(
    e.dataTransfer.getData("text/plain") || draggedTopicId
  );

  const destinationModuleId = Number(targetModuleId);

  if (!draggedId || !destinationModuleId) {
    setDraggedTopicId(null);
    return;
  }

  // Previous data backup
  const previousLessons = [...lessons];

  const draggedLesson = previousLessons.find(
    (lesson) => Number(lesson.id) === draggedId
  );

  if (!draggedLesson) {
    setDraggedTopicId(null);
    return;
  }

  // Prevent dropping a topic onto itself
  if (
    targetTopicId !== null &&
    Number(targetTopicId) === draggedId &&
    Number(getLessonModuleId(draggedLesson)) === destinationModuleId
  ) {
    setDraggedTopicId(null);
    return;
  }

  // Group topics according to their modules
  const groupedTopics = new Map();

  modules.forEach((module) => {
    groupedTopics.set(Number(module.id), []);
  });

  previousLessons.forEach((lesson) => {
    const moduleId = Number(getLessonModuleId(lesson));

    if (groupedTopics.has(moduleId)) {
      groupedTopics.get(moduleId).push(lesson);
    }
  });

  // Check whether every topic belongs to a loaded module
  const groupedTopicCount = Array.from(groupedTopics.values())
    .reduce((total, topicList) => total + topicList.length, 0);

  if (groupedTopicCount !== previousLessons.length) {
    setReorderError(
      "Some topics are not assigned to a valid module. Please assign them first."
    );
    setDraggedTopicId(null);
    return;
  }

  // Sort topics inside every module
  groupedTopics.forEach((topicList) => {
    topicList.sort(
      (a, b) =>
        Number(a.order || 0) - Number(b.order || 0) ||
        Number(a.id) - Number(b.id)
    );
  });

  const sourceModuleId = Number(
    getLessonModuleId(draggedLesson)
  );

  const sourceTopics = groupedTopics.get(sourceModuleId);
  const destinationTopics = groupedTopics.get(destinationModuleId);

  if (!sourceTopics || !destinationTopics) {
    setDraggedTopicId(null);
    return;
  }

  // Remove topic from source module
  const sourceIndex = sourceTopics.findIndex(
    (lesson) => Number(lesson.id) === draggedId
  );

  if (sourceIndex === -1) {
    setDraggedTopicId(null);
    return;
  }

  const [movedTopic] = sourceTopics.splice(sourceIndex, 1);

  // Find destination position
  let insertIndex = destinationTopics.length;

  if (targetTopicId !== null) {
    const foundIndex = destinationTopics.findIndex(
      (lesson) => Number(lesson.id) === Number(targetTopicId)
    );

    if (foundIndex !== -1) {
      insertIndex = foundIndex;
    }
  }

  // Insert topic into destination module
  destinationTopics.splice(insertIndex, 0, movedTopic);

  // Normalize order and prepare updated frontend data
  const updatedLessons = [];

  groupedTopics.forEach((topicList, moduleId) => {
    topicList.forEach((lesson, index) => {
      updatedLessons.push({
        ...lesson,
        module: Number(moduleId),
        module_id: Number(moduleId),
        order: index + 1,
      });
    });
  });

  // Build the exact payload expected by your backend
  const modulesPayload = modules.map((module) => ({
    module_id: Number(module.id),
    topic_ids: (
      groupedTopics.get(Number(module.id)) || []
    ).map((lesson) => Number(lesson.id)),
  }));

  const payload = {
    course: Number(id),
    modules: modulesPayload,
  };

  // Optimistic UI update
  setLessons(updatedLessons);
  setDraggedTopicId(null);
  setReorderError("");

  try {
    setReorderingTopics(true);

    await api.post(
      "core/lesson/reorder/",
      payload
    );

    setTopicSuccess("Topic order updated successfully!");

    // Reload saved data from database
    await fetchCourseLessons();

  } catch (error) {
    console.error(
      "Topic reorder error:",
      error.response?.data
    );

    console.error(
      "Submitted reorder payload:",
      payload
    );

    // Restore previous data
    setLessons(previousLessons);

    const errorData = error.response?.data;

    setReorderError(
      errorData?.detail ||
      errorData?.course ||
      errorData?.modules ||
      errorData?.module_id ||
      errorData?.topic_ids ||
      "Unable to reorder topics. Please try again."
    );

  } finally {
    setReorderingTopics(false);
    setDraggedTopicId(null);
  }
};


  // =====================================
  // ENROLLMENT
  // =====================================

  const handleEnrollment = async () => {
    if (!user) {
      navigate("/login", {
        state: {
          from: {
            pathname: location.pathname,
          },
        },
      });

      return;
    }

    if (user.role !== "student") {
      setEnrollmentError("Only students can enroll in courses.");
      return;
    }

    try {
      setEnrolling(true);
      setEnrollmentMessage("");
      setEnrollmentError("");

      const response = await api.post("core/enrollment/", {
        course: Number(id),
      });

      setEnrollmentMessage(
        "Enrollment successful! Please complete your payment."
      );

      setEnrollmentId(response.data.id);
    } catch (error) {
      console.error("Enrollment error:", error.response?.data);

      const errorData = error.response?.data;

      setEnrollmentError(
        errorData?.detail ||
          errorData?.non_field_errors?.[0] ||
          errorData?.course?.[0] ||
          "Enrollment failed. Please try again."
      );
    } finally {
      setEnrolling(false);
    }
  };

  // =====================================
  // LOADING
  // =====================================

  if (loading) {
    return (
      <div className="container mt-5 text-center">
        <div className="spinner-border text-primary" role="status" />
        <p className="mt-3">Loading course details...</p>
      </div>
    );
  }

  // =====================================
  // ERROR
  // =====================================

  if (error) {
    return (
      <div className="container mt-5">
        <div className="alert alert-danger">{error}</div>

        <Link to="/" className="btn btn-secondary">
          Back to Courses
        </Link>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="container mt-5">
        Course not found.
      </div>
    );
  }

  // =====================================
  // COURSE INFORMATION
  // =====================================

  const instructorName =
    course.instructor_name ||
    course.instructor?.username ||
    "N/A";

  const courseType =
    course.course_type === "offline" ? "Offline" : "Online";

  // =====================================
  // MAIN UI
  // =====================================

  return (
    <div className="container py-5">

      {/* BREADCRUMB */}

      <div className="mb-4">
        <Link to="/" className="text-decoration-none">
          Home
        </Link>

        <span className="text-muted"> / Course Details</span>
      </div>

      <div className="row g-4">

        {/* LEFT SIDE */}

        <div className="col-lg-8">

          {/* COURSE BANNER */}

          <div className="card border-0 shadow-sm mb-4">

            {course.banner && (
              <img
                src={course.banner}
                alt={course.title}
                className="card-img-top"
                style={{
                  height: "350px",
                  objectFit: "cover",
                }}
              />
            )}

            <div className="card-body p-4">

              <div className="mb-3">
                <span className="badge bg-primary me-2">
                  {categoryName}
                </span>

                <span
                  className={`badge ${
                    course.course_type === "offline"
                      ? "bg-warning text-dark"
                      : "bg-success"
                  }`}
                >
                  {courseType}
                </span>
              </div>

              <h2 className="fw-bold mb-3">
                {course.title}
              </h2>

              <p className="text-muted mb-0">
                Instructor:
                <strong className="ms-2">
                  {instructorName}
                </strong>
              </p>

            </div>
          </div>

          {/* ABOUT COURSE */}

          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body p-4">

              <h4 className="fw-bold mb-3">
                About This Course
              </h4>

              <p
                className="text-secondary mb-0"
                style={{
                  whiteSpace: "pre-line",
                  lineHeight: "1.8",
                }}
              >
                {course.description || "No description available."}
              </p>

            </div>
          </div>

          {/* COURSE CURRICULUM */}

          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body p-4">

              {/* HEADER */}

              <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">

                <div>
                  <h4 className="fw-bold mb-1">
                    Course Curriculum
                  </h4>

                  <p className="text-muted small mb-0">
                    Explore the modules and topics included in this course.
                  </p>
                </div>

                {!moduleLoading && (
                  <span className="badge bg-primary fs-6">
                    {modules.length} Modules
                  </span>
                )}

              </div>

              {/* DRAG AND DROP INSTRUCTION */}

              {canManageModules && (
                <div className="alert alert-info py-2 mb-3">
                  <i className="bi bi-arrows-move me-2" />

                  Drag the grip icon to reorder a topic or move it
                  to another module.
                </div>
              )}

              {/* REORDER LOADING */}

              {reorderingTopics && (
                <div className="alert alert-primary py-2">
                  <span className="spinner-border spinner-border-sm me-2" />
                  Saving topic order...
                </div>
              )}

              {/* REORDER ERROR */}

              {reorderError && (
                <div className="alert alert-danger">
                  {reorderError}

                  <button
                    type="button"
                    className="btn-close float-end"
                    onClick={() => setReorderError("")}
                  />
                </div>
              )}

              {/* ADD MODULE BUTTON */}

              {canManageModules && (
                <div className="mb-4">

                  <button
                    type="button"
                    className="btn btn-outline-primary"
                    onClick={() => {
                      setShowModuleForm(!showModuleForm);
                      setModuleCreateError("");
                      setModuleSuccess("");
                      setEditingModuleId(null);
                    }}
                  >
                    <i className="bi bi-plus-circle me-2" />

                    {showModuleForm
                      ? "Cancel"
                      : "Add New Module"}
                  </button>

                </div>
              )}

              {/* CREATE MODULE FORM */}

              {showModuleForm && canManageModules && (
                <div className="border rounded-3 p-3 p-md-4 mb-4 bg-light">

                  <h5 className="fw-bold mb-3">
                    Create New Module
                  </h5>

                  <form onSubmit={handleCreateModule}>

                    <div className="mb-3">
                      <label className="form-label fw-semibold">
                        Module Title
                      </label>

                      <input
                        type="text"
                        className="form-control"
                        placeholder="Example: Module 1 - Introduction"
                        value={moduleTitle}
                        onChange={(e) =>
                          setModuleTitle(e.target.value)
                        }
                        required
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label fw-semibold">
                        Module Description
                      </label>

                      <textarea
                        className="form-control"
                        rows="3"
                        placeholder="Write a short module description..."
                        value={moduleDescription}
                        onChange={(e) =>
                          setModuleDescription(e.target.value)
                        }
                      />
                    </div>

                    {moduleCreateError && (
                      <div className="alert alert-danger">
                        {moduleCreateError}
                      </div>
                    )}

                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={creatingModule}
                    >
                      {creatingModule
                        ? "Creating..."
                        : "Create Module"}
                    </button>

                  </form>
                </div>
              )}

              {/* MODULE SUCCESS */}

              {moduleSuccess && (
                <div className="alert alert-success alert-dismissible fade show">

                  {moduleSuccess}

                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setModuleSuccess("")}
                  />

                </div>
              )}

              {/* TOPIC SUCCESS */}

              {topicSuccess && (
                <div className="alert alert-success alert-dismissible fade show">

                  {topicSuccess}

                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setTopicSuccess("")}
                  />

                </div>
              )}

              {/* MODULE LOADING */}

              {moduleLoading && (
                <div className="text-center py-4">
                  <div className="spinner-border spinner-border-sm text-primary" />

                  <p className="text-muted mt-2 mb-0">
                    Loading modules...
                  </p>
                </div>
              )}

              {/* MODULE ERROR */}

              {moduleError && (
                <div className="alert alert-warning">

                  {moduleError}

                  <button
                    type="button"
                    className="btn btn-sm btn-outline-primary ms-3"
                    onClick={fetchModules}
                  >
                    Retry
                  </button>

                </div>
              )}

              {/* MODULE LIST */}

              {!moduleLoading &&
                !moduleError &&
                (modules.length > 0 ? (

                  <div className="accordion" id="courseModules">

                    {modules.map((module, index) => {

                      const moduleLessons =
                        getModuleLessons(module.id);

                      return (

                        <div
                          className="accordion-item mb-3 border rounded-3 overflow-hidden"
                          key={module.id}
                        >

                          {/* MODULE HEADER */}

                          <h2 className="accordion-header">

                            <button
                              className={`accordion-button ${
                                index !== 0 ? "collapsed" : ""
                              } fw-semibold`}
                              type="button"
                              data-bs-toggle="collapse"
                              data-bs-target={`#module-${module.id}`}
                              aria-expanded={index === 0}
                              aria-controls={`module-${module.id}`}
                            >

                              <span className="me-3 text-primary">
                                <i className="bi bi-folder2-open fs-5" />
                              </span>

                              <span className="flex-grow-1">
                                {module.title}
                              </span>

                              <span className="badge bg-primary rounded-pill me-3">
                                {moduleLessons.length} Topics
                              </span>

                            </button>

                          </h2>

                          {/* MODULE BODY */}

                          <div
                            id={`module-${module.id}`}
                            className={`accordion-collapse collapse ${
                              index === 0 ? "show" : ""
                            }`}
                            data-bs-parent="#courseModules"
                          >

                            <div className="accordion-body">

                              {/* EDIT AND DELETE MODULE */}

                              {canManageModules && (
                                <div className="d-flex gap-2 flex-wrap mb-3">

                                  <button
                                    type="button"
                                    className="btn btn-sm btn-outline-primary"
                                    onClick={() =>
                                      handleEditModule(module)
                                    }
                                    disabled={
                                      updatingModule ||
                                      deletingModuleId !== null
                                    }
                                  >
                                    <i className="bi bi-pencil-square me-1" />
                                    Edit Module
                                  </button>

                                  <button
                                    type="button"
                                    className="btn btn-sm btn-outline-danger"
                                    onClick={() =>
                                      handleDeleteModule(module)
                                    }
                                    disabled={
                                      deletingModuleId !== null ||
                                      updatingModule
                                    }
                                  >
                                    <i className="bi bi-trash me-1" />

                                    {deletingModuleId === module.id
                                      ? "Deleting..."
                                      : "Delete Module"}
                                  </button>

                                </div>
                              )}

                              {/* EDIT MODULE FORM */}

                              {editingModuleId === module.id &&
                                canManageModules && (

                                  <div className="border rounded-3 p-3 p-md-4 mb-4 bg-light">

                                    <h6 className="fw-bold mb-3">
                                      Edit Module: {module.title}
                                    </h6>

                                    <form
                                      onSubmit={(e) =>
                                        handleUpdateModule(e, module.id)
                                      }
                                    >

                                      <div className="mb-3">
                                        <label className="form-label fw-semibold">
                                          Module Title
                                        </label>

                                        <input
                                          type="text"
                                          className="form-control"
                                          value={editModuleTitle}
                                          onChange={(e) =>
                                            setEditModuleTitle(e.target.value)
                                          }
                                          required
                                        />
                                      </div>

                                      <div className="mb-3">
                                        <label className="form-label fw-semibold">
                                          Module Description
                                        </label>

                                        <textarea
                                          className="form-control"
                                          rows="3"
                                          value={editModuleDescription}
                                          onChange={(e) =>
                                            setEditModuleDescription(e.target.value)
                                          }
                                        />
                                      </div>

                                      {editModuleError && (
                                        <div className="alert alert-danger">
                                          {editModuleError}
                                        </div>
                                      )}

                                      <div className="d-flex gap-2">

                                        <button
                                          type="submit"
                                          className="btn btn-primary"
                                          disabled={updatingModule}
                                        >
                                          {updatingModule
                                            ? "Updating..."
                                            : "Update Module"}
                                        </button>

                                        <button
                                          type="button"
                                          className="btn btn-secondary"
                                          disabled={updatingModule}
                                          onClick={() => {
                                            setEditingModuleId(null);
                                            setEditModuleError("");
                                          }}
                                        >
                                          Cancel
                                        </button>

                                      </div>

                                    </form>

                                  </div>
                                )}

                              {/* MODULE DESCRIPTION */}

                              {module.description && (
                                <p className="text-muted mb-3">
                                  {module.description}
                                </p>
                              )}

                              {/* ADD TOPIC BUTTON */}

                              {canManageModules && (
                                <div className="mb-3">

                                  <button
                                    type="button"
                                    className="btn btn-sm btn-outline-primary"
                                    onClick={() => {
                                      const isOpening =
                                        showTopicFormFor !== module.id;

                                      setShowTopicFormFor(
                                        isOpening ? module.id : null
                                      );

                                      setSelectedModuleId(
                                        isOpening
                                          ? String(module.id)
                                          : ""
                                      );

                                      setTopicTitle("");
                                      setTopicDescription("");
                                      setTopicError("");
                                      setTopicSuccess("");
                                    }}
                                  >

                                    <i className="bi bi-plus-circle me-2" />

                                    {showTopicFormFor === module.id
                                      ? "Cancel"
                                      : "Add Topic"}

                                  </button>

                                </div>
                              )}

                              {/* CREATE TOPIC FORM */}

                              {showTopicFormFor === module.id &&
                                canManageModules && (

                                  <div className="border rounded-3 p-3 mb-4 bg-light">

                                    <h6 className="fw-bold mb-3">
                                      Add Topic
                                    </h6>

                                    <form onSubmit={handleCreateTopic}>

                                      <div className="mb-3">
                                        <label className="form-label fw-semibold">
                                          Topic Title
                                        </label>

                                        <input
                                          type="text"
                                          className="form-control"
                                          placeholder="Enter topic title"
                                          value={topicTitle}
                                          onChange={(e) =>
                                            setTopicTitle(e.target.value)
                                          }
                                          required
                                        />
                                      </div>

                                      <div className="mb-3">

                                        <label className="form-label fw-semibold">
                                          Select Module{" "}
                                          <span className="text-danger">*</span>
                                        </label>

                                        <select
                                          className="form-select"
                                          value={selectedModuleId}
                                          onChange={(e) =>
                                            setSelectedModuleId(e.target.value)
                                          }
                                          required
                                        >

                                          <option value="">
                                            Choose a module
                                          </option>

                                          {modules.map((item) => (
                                            <option
                                              key={item.id}
                                              value={item.id}
                                            >
                                              {item.title}
                                            </option>
                                          ))}

                                        </select>

                                      </div>

                                      {topicError && (
                                        <div className="alert alert-danger">
                                          {topicError}
                                        </div>
                                      )}

                                      <button
                                        type="submit"
                                        className="btn btn-primary"
                                        disabled={
                                          creatingTopic ||
                                          !selectedModuleId
                                        }
                                      >
                                        {creatingTopic
                                          ? "Creating..."
                                          : "Create Topic"}
                                      </button>

                                    </form>

                                  </div>
                                )}

                              {/* TOPIC LIST / DROP ZONE */}

                              <div
                                className="list-group list-group-flush rounded"
                                onDragOver={handleTopicDragOver}
                                onDrop={(e) =>
                                  handleTopicDrop(e, module.id)
                                }
                                style={{
                                  minHeight: canManageModules ? "45px" : "auto",
                                  border: canManageModules
                                    ? "1px dashed #ced4da"
                                    : "none",
                                  borderRadius: "8px",
                                }}
                              >

                                {moduleLessons.length > 0 ? (

                                  moduleLessons.map(
                                    (lesson, lessonIndex) => (

                                      <div
                                        key={lesson.id}
                                        className={`list-group-item px-2 py-3 ${
                                          draggedTopicId === lesson.id
                                            ? "bg-light opacity-50"
                                            : ""
                                        }`}
                                        draggable={canDragTopics}
                                        onDragStart={(e) =>
                                          handleTopicDragStart(e, lesson)
                                        }
                                        onDragEnd={handleTopicDragEnd}
                                        onDragOver={handleTopicDragOver}
                                        onDrop={(e) =>
                                          handleTopicDrop(
                                            e,
                                            module.id,
                                            lesson.id
                                          )
                                        }
                                        style={{
                                          cursor: canDragTopics
                                            ? "grab"
                                            : "default",
                                        }}
                                      >

                                        <div className="d-flex align-items-center gap-3">

                                          {/* DRAG HANDLE */}

                                          {canManageModules && (
                                            <div
                                              className="text-secondary flex-shrink-0"
                                              title="Drag to reorder or move topic"
                                              style={{
                                                cursor: canDragTopics
                                                  ? "grab"
                                                  : "not-allowed",
                                              }}
                                            >
                                              <i className="bi bi-grip-vertical fs-4" />
                                            </div>
                                          )}

                                          {/* TOPIC NUMBER */}

                                          <div
                                            className="rounded-circle bg-primary bg-opacity-10 text-primary d-flex justify-content-center align-items-center flex-shrink-0"
                                            style={{
                                              width: "35px",
                                              height: "35px",
                                            }}
                                          >
                                            {lesson.order || lessonIndex + 1}
                                          </div>

                                          {/* TOPIC TITLE */}

                                          <div className="flex-grow-1">

                                            <h6 className="fw-semibold mb-0">
                                              {lesson.title}
                                            </h6>

                                          </div>

                                          {/* EDIT AND DELETE */}

                                          {canManageModules && (
                                            <div className="d-flex gap-2 flex-shrink-0">

                                              <button
                                                type="button"
                                                className="btn btn-sm btn-outline-primary"
                                                title="Edit Topic"
                                                onClick={() =>
                                                  handleEditTopic(lesson)
                                                }
                                                disabled={
                                                  updatingTopic ||
                                                  deletingTopicId !== null ||
                                                  reorderingTopics
                                                }
                                              >
                                                <i className="bi bi-pencil-square" />
                                              </button>

                                              <button
                                                type="button"
                                                className="btn btn-sm btn-outline-danger"
                                                title="Delete Topic"
                                                onClick={() =>
                                                  handleDeleteTopic(lesson)
                                                }
                                                disabled={
                                                  deletingTopicId === lesson.id ||
                                                  updatingTopic ||
                                                  reorderingTopics
                                                }
                                              >
                                                {deletingTopicId === lesson.id
                                                  ? (
                                                    <span
                                                      className="spinner-border spinner-border-sm"
                                                      role="status"
                                                    />
                                                  )
                                                  : (
                                                    <i className="bi bi-trash" />
                                                  )}
                                              </button>

                                            </div>
                                          )}

                                          {!canManageModules && (
                                            <i className="bi bi-journal-text text-primary fs-5" />
                                          )}

                                        </div>

                                      </div>

                                    )
                                  )

                                ) : (

                                  <div className="text-center text-muted small py-3">
                                    {canManageModules
                                      ? "No topics here. Drag a topic into this module or add a new topic."
                                      : "No topics have been added to this module yet."}
                                  </div>

                                )}

                              </div>

                            </div>

                          </div>

                        </div>

                      );
                    })}

                  </div>

                ) : (

                  <div className="text-center py-4 border rounded-3">

                    <i className="bi bi-folder2-open fs-1 text-muted" />

                    <h6 className="fw-bold mt-3">
                      No modules available
                    </h6>

                    <p className="text-muted small mb-0">
                      Course curriculum has not been added yet.
                    </p>

                  </div>

                ))}

              {/* TOPIC LOADING */}

              {lessonLoading && (
                <p className="text-muted small mt-3 mb-0">
                  Loading topics...
                </p>
              )}

              {/* TOPIC ERROR */}

              {lessonError && (
                <div className="alert alert-warning mt-3">

                  {lessonError}

                  <button
                    type="button"
                    className="btn btn-sm btn-outline-primary ms-3"
                    onClick={fetchCourseLessons}
                  >
                    Retry
                  </button>

                </div>
              )}

              {/* INFORMATION */}

              <div className="alert alert-info mt-4 mb-0">

                <i className="bi bi-info-circle me-2" />

                Videos and study materials are available to students after
                payment approval.

              </div>

            </div>
          </div>

        </div>

        {/* RIGHT SIDE: COURSE OVERVIEW */}

        <div className="col-lg-4">

          <div
            className="card border-0 shadow-sm"
            style={{
              position: "sticky",
              top: "90px",
            }}
          >

            <div className="card-body p-4">

              <h4 className="fw-bold mb-4">
                Course Overview
              </h4>

              <h2 className="text-primary fw-bold mb-4">
                ৳{Number(course.price).toLocaleString("en-BD")}
              </h2>

              <hr />

              <div className="d-flex justify-content-between mb-3">
                <span className="text-muted">
                  <i className="bi bi-clock me-2" />
                  Duration
                </span>

                <strong>{course.duration} Hours</strong>
              </div>

              <div className="d-flex justify-content-between mb-3">
                <span className="text-muted">
                  <i className="bi bi-laptop me-2" />
                  Course Type
                </span>

                <strong>{courseType}</strong>
              </div>

              <div className="d-flex justify-content-between mb-3">
                <span className="text-muted">
                  <i className="bi bi-book me-2" />
                  Category
                </span>

                <strong>{categoryName}</strong>
              </div>

              <div className="d-flex justify-content-between mb-3">
                <span className="text-muted">
                  <i className="bi bi-person me-2" />
                  Instructor
                </span>

                <strong>{instructorName}</strong>
              </div>

              <div className="d-flex justify-content-between mb-3">
                <span className="text-muted">
                  <i className="bi bi-folder2 me-2" />
                  Modules
                </span>

                <strong>{modules.length}</strong>
              </div>

              <div className="d-flex justify-content-between mb-3">
                <span className="text-muted">
                  <i className="bi bi-journal-text me-2" />
                  Topics
                </span>

                <strong>{lessons.length}</strong>
              </div>

              <hr />

              {/* ENROLLMENT SUCCESS */}

              {enrollmentMessage && (
                <div className="alert alert-success">
                  {enrollmentMessage}
                </div>
              )}

              {/* ENROLLMENT ERROR */}

              {enrollmentError && (
                <div className="alert alert-danger">
                  {enrollmentError}
                </div>
              )}

              {/* PAYMENT BUTTON */}

              {enrollmentId && (
                <button
                  type="button"
                  className="btn btn-success w-100 mb-2"
                  onClick={() =>
                    navigate(`/student/payment/${enrollmentId}`)
                  }
                >
                  Proceed to Payment
                </button>
              )}

              {/* ENROLLMENT BUTTON */}

              {course.is_active && !enrollmentId && (
                <button
                  type="button"
                  className="btn btn-primary btn-lg w-100"
                  onClick={handleEnrollment}
                  disabled={enrolling || !!enrollmentMessage}
                >
                  {enrolling
                    ? "Please Wait..."
                    : !user
                      ? "Login to Enroll"
                      : user.role !== "student"
                        ? "Only Students Can Enroll"
                        : "Enroll Now"}
                </button>
              )}

              <p className="text-center text-muted small mt-3 mb-0">
                You can explore course content before enrollment.
              </p>

            </div>
          </div>

        </div>

      </div>

      {/* BACK TO COURSES */}

      <div className="mt-4">
        <Link to="/" className="btn btn-outline-secondary">
          <i className="bi bi-arrow-left me-2" />
          Back to Courses
        </Link>
      </div>

      {/* EDIT TOPIC MODAL */}

      {editingTopicId !== null && (
        <>
          <div
            className="modal fade show d-block"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
            style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
          >

            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content border-0 shadow">

                <div className="modal-header">

                  <h5 className="modal-title fw-bold">
                    <i className="bi bi-pencil-square text-primary me-2" />
                    Edit Topic
                  </h5>

                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => {
                      if (!updatingTopic) {
                        setEditingTopicId(null);
                        setEditTopicError("");
                      }
                    }}
                    disabled={updatingTopic}
                  />

                </div>

                <form onSubmit={handleUpdateTopic}>

                  <div className="modal-body">

                    <div className="mb-3">

                      <label className="form-label fw-semibold">
                        Topic Title <span className="text-danger">*</span>
                      </label>

                      <input
                        type="text"
                        className="form-control"
                        placeholder="Enter topic title"
                        value={editedTopicTitle}
                        onChange={(e) =>
                          setEditedTopicTitle(e.target.value)
                        }
                        required
                      />

                    </div>

                    <div className="mb-3">

                      <label className="form-label fw-semibold">
                        Select Module <span className="text-danger">*</span>
                      </label>

                      <select
                        className="form-select"
                        value={editedModuleId}
                        onChange={(e) =>
                          setEditedModuleId(e.target.value)
                        }
                        required
                      >

                        <option value="">
                          Choose a module
                        </option>

                        {modules.map((module) => (
                          <option
                            key={module.id}
                            value={module.id}
                          >
                            {module.title}
                          </option>
                        ))}

                      </select>

                      <small className="text-muted">
                        You can move this topic to another module in the same course.
                      </small>

                    </div>

                    {editTopicError && (
                      <div className="alert alert-danger mb-0">
                        {editTopicError}
                      </div>
                    )}

                  </div>

                  <div className="modal-footer">

                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => {
                        setEditingTopicId(null);
                        setEditTopicError("");
                      }}
                      disabled={updatingTopic}
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={
                        updatingTopic ||
                        !editedTopicTitle.trim() ||
                        !editedModuleId
                      }
                    >
                      {updatingTopic ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" />
                          Updating...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-check-circle me-2" />
                          Update Topic
                        </>
                      )}
                    </button>

                  </div>

                </form>

              </div>
            </div>

          </div>
        </>
      )}

    </div>
  );
}

export default StudentCourseDetails;
