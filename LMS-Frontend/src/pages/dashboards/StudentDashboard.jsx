
import { useAuth } from "../../context/AuthContext";

function StudentDashboard() {
  const { user } = useAuth();

  return (
    <div className="container py-5">

      {/* Dashboard Heading */}
      <h1 className="mb-4">Student Dashboard</h1>

      {/* Welcome Section */}
      <div className="card shadow-sm p-4">

        <h3 className="mb-3">
          Welcome, {user?.username}!
        </h3>

        <p className="text-muted mb-4">
          Welcome to your learning dashboard.
          Continue learning and improve your skills.
        </p>

        <hr />

        {/* Student Information */}
        <h5 className="mb-3">Student Information</h5>

        <p>
          <strong>Username:</strong> {user?.username}
        </p>

        <p>
          <strong>Email:</strong> {user?.email || "Not available"}
        </p>

        <p>
          <strong>Role:</strong> {user?.role}
        </p>

      </div>

      {/* Learning Information */}
      <div className="card shadow-sm p-4 mt-4">

        <h4 className="mb-3">My Learning</h4>

        <p className="text-muted mb-0">
          You can access your enrolled courses, track your
          learning progress, view payment history, and download
          certificates using the navigation menu above.
        </p>

      </div>

    </div>
  );
}

export default StudentDashboard;
