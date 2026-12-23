
// import { useState, useEffect } from "react";
// import { Link, useParams } from "react-router-dom";
// import api from "../../services/api";
// import { useAuth } from "../../context/AuthContext";

// function CourseDetails() {
//   const { id } = useParams();
//   const { user } = useAuth();

//   const [course, setCourse] = useState(null);
//   const [categories, setCategories] = useState([]);
//   const [enrollments, setEnrollments] = useState([]);

//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   const isTeacher = user?.role === "teacher";

//   const backUrl = isTeacher
//     ? "/teacher/courses"
//     : "/admin/courses";

//   // Lesson Management URL
//   const lessonManagementUrl = isTeacher
//     ? `/teacher/courses/${id}/lessons`
//     : `/admin/courses/${id}/lessons`;

//   useEffect(() => {
//     const fetchCourseDetails = async () => {
//       try {
//         setLoading(true);
//         setError("");

//         const [courseResponse, categoryResponse, enrollmentResponse] =
//           await Promise.all([
//             api.get(`core/course/${id}/`),
//             api.get("core/category/"),
//             api.get("core/enrollment/"),
//           ]);

//         setCourse(courseResponse.data);

//         const categoryData = categoryResponse.data;
//         setCategories(
//           Array.isArray(categoryData)
//             ? categoryData
//             : categoryData.results || []
//         );

//         const enrollmentData = enrollmentResponse.data;

//         const allEnrollments = Array.isArray(enrollmentData)
//           ? enrollmentData
//           : enrollmentData.results || [];

//         const courseEnrollments = allEnrollments.filter(
//           (item) => String(item.course) === String(id)
//         );

//         setEnrollments(courseEnrollments);

//       } catch (err) {
//         console.error("Course details error:", err);

//         setError(
//           err.response?.data?.detail ||
//           "Unable to load course details."
//         );
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchCourseDetails();
//   }, [id]);

//   const getCategoryName = () => {
//     const category = categories.find(
//       (item) => String(item.id) === String(course?.category)
//     );

//     return category?.title || "Uncategorized";
//   };

//   const getStudentName = (student) => {
//     if (!student) return "Unknown Student";

//     const fullName = [
//       student.first_name,
//       student.last_name,
//     ]
//       .filter(Boolean)
//       .join(" ");

//     return fullName || student.username || "Unknown Student";
//   };

//   if (loading) {
//     return (
//       <div className="container py-5 text-center">
//         <div className="spinner-border text-primary" />
//         <p className="mt-3">Loading course details...</p>
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <div className="container py-5">
//         <div className="alert alert-danger">{error}</div>
//         <Link to={backUrl} className="btn btn-secondary">
//           Back to Courses
//         </Link>
//       </div>
//     );
//   }

//   if (!course) return null;

//   return (
//     <div className="container py-4">

//       {/* Header */}
//       <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
//         <div>
//           <h2 className="fw-bold mb-1">Course Details</h2>
//           <p className="text-muted mb-0">
//             View course information and enrolled students.
//           </p>
//         </div>

//         <Link to={backUrl} className="btn btn-outline-secondary">
//           <i className="bi bi-arrow-left me-2"></i>
//           Back to Courses
//         </Link>
//       </div>

//       {/* Course Information */}
//       <div className="card shadow-sm border-0 mb-4">

//         {course.banner && (
//           <img
//             src={course.banner}
//             className="card-img-top"
//             alt={course.title}
//             style={{
//               height: "300px",
//               objectFit: "cover",
//             }}
//           />
//         )}

//         <div className="card-body p-4">

//           <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">

//             <div>
//               <span className="badge bg-primary mb-2">
//                 {getCategoryName()}
//               </span>

//               <h3 className="fw-bold">{course.title}</h3>

//               <p className="text-muted">
//                 Instructor: {course.instructor_name || "Not assigned"}
//               </p>
//             </div>

//             <span
//               className={`badge ${
//                 course.is_active ? "bg-success" : "bg-secondary"
//               }`}
//             >
//               {course.is_active ? "Active" : "Inactive"}
//             </span>

//           </div>

//           <hr />

//           <h5 className="fw-semibold">Course Description</h5>

//           <p className="text-muted">
//             {course.description || "No description available."}
//           </p>

//           <hr />

//           <div className="row g-3">

//             <div className="col-md-4">
//               <div className="bg-light rounded p-3">
//                 <small className="text-muted">Course Price</small>
//                 <h4 className="fw-bold text-primary mb-0">
//                   ৳{course.price}
//                 </h4>
//               </div>
//             </div>

//             <div className="col-md-4">
//               <div className="bg-light rounded p-3">
//                 <small className="text-muted">Duration</small>
//                 <h4 className="fw-bold mb-0">
//                   {course.duration} Hours
//                 </h4>
//               </div>
//             </div>

//             <div className="col-md-4">
//               <div className="bg-light rounded p-3">
//                 <small className="text-muted">Total Enrollments</small>
//                 <h4 className="fw-bold text-success mb-0">
//                   {enrollments.length}
//                 </h4>
//               </div>
//             </div>

//           </div>

//           {/* Manage Lessons Button */}
//           <hr />

//           <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">

//             <div>
//               <h5 className="fw-bold mb-1">
//                 <i className="bi bi-collection-play me-2 text-primary"></i>
//                 Course Lessons
//               </h5>

//               <p className="text-muted mb-0">
//                 Create, manage and reorder lessons for this course.
//               </p>
//             </div>

//             <Link
//               to={lessonManagementUrl}
//               state={{ courseTitle: course.title }}
//               className="btn btn-primary"
//             >
//               <i className="bi bi-list-ol me-2"></i>
//               Manage Lessons
//               <i className="bi bi-arrow-right ms-2"></i>
//             </Link>

//           </div>

//         </div>
//       </div>

//       {/* Enrolled Students */}
//       <div className="card shadow-sm border-0">

//         <div className="card-header bg-white p-3">
//           <h5 className="fw-bold mb-0">
//             Enrolled Students ({enrollments.length})
//           </h5>
//         </div>

//         <div className="card-body p-0">

//           {enrollments.length === 0 ? (

//             <div className="text-center py-5">
//               <h6 className="text-muted">
//                 No students enrolled in this course yet.
//               </h6>
//             </div>

//           ) : (

//             <div className="table-responsive">

//               <table className="table table-hover align-middle mb-0">

//                 <thead className="table-light">
//                   <tr>
//                     <th className="ps-3">#</th>
//                     <th>Student</th>
//                     <th>Username</th>
//                     <th>Enrollment Date</th>
//                     <th>Progress</th>
//                     <th>Status</th>
//                     <th>Completion</th>
//                   </tr>
//                 </thead>

//                 <tbody>

//                   {enrollments.map((enrollment, index) => (

//                     <tr key={enrollment.id}>

//                       <td className="ps-3">{index + 1}</td>

//                       <td className="fw-semibold">
//                         {getStudentName(enrollment.student_details)}
//                       </td>

//                       <td>
//                         {enrollment.student_details?.username || "-"}
//                       </td>

//                       <td>
//                         {new Date(
//                           enrollment.created_at
//                         ).toLocaleDateString()}
//                       </td>

//                       <td style={{ minWidth: "140px" }}>

//                         <div className="d-flex align-items-center gap-2">

//                           <div className="progress flex-grow-1" style={{ height: "8px" }}>
//                             <div
//                               className="progress-bar"
//                               role="progressbar"
//                               style={{
//                                 width: `${enrollment.progress}%`,
//                               }}
//                             />
//                           </div>

//                           <small>{enrollment.progress}%</small>

//                         </div>

//                       </td>

//                       <td>
//                         <span
//                           className={`badge ${
//                             enrollment.is_active
//                               ? "bg-success"
//                               : "bg-warning text-dark"
//                           }`}
//                         >
//                           {enrollment.is_active ? "Active" : "Pending"}
//                         </span>
//                       </td>

//                       <td>
//                         <span
//                           className={`badge ${
//                             enrollment.is_completed
//                               ? "bg-success"
//                               : "bg-secondary"
//                           }`}
//                         >
//                           {enrollment.is_completed
//                             ? "Completed"
//                             : "In Progress"}
//                         </span>
//                       </td>

//                     </tr>

//                   ))}

//                 </tbody>

//               </table>

//             </div>

//           )}

//         </div>
//       </div>

//     </div>
//   );
// }

// export default CourseDetails;
