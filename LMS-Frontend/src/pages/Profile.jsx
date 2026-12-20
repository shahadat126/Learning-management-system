
import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function Profile() {

  const { updateUser } = useAuth();

  const [profile, setProfile] = useState({
    username: "",
    first_name: "",
    last_name: "",
    email: "",
    mobile_no: "",
    role: "",
    profile_image: null,
  });

  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch profile
  useEffect(() => {

    const fetchProfile = async () => {
      try {
        const response = await api.get("users/profile/");

        setProfile(response.data);

      } catch (err) {
        console.error("Profile loading error:", err);

        setError(
          err.response?.data?.detail ||
          "Unable to load profile."
        );

      } finally {
        setLoading(false);
      }
    };

    fetchProfile();

  }, []);

  // Create image preview
  useEffect(() => {

    if (!selectedImage) {
      setImagePreview(profile.profile_image || "");
      return;
    }

    const objectUrl = URL.createObjectURL(selectedImage);

    setImagePreview(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };

  }, [selectedImage, profile.profile_image]);

  // Handle text input changes
  const handleChange = (e) => {

    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle image selection
  const handleImageChange = (e) => {

    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    setError("");
    setSuccess("");
    setSelectedImage(file);
  };

  // Upload profile image
  const handleImageUpload = async () => {

    if (!selectedImage) {
      setError("Please choose an image first.");
      return;
    }

    setUploadingImage(true);
    setError("");
    setSuccess("");

    try {

      const formData = new FormData();

      formData.append("profile_image", selectedImage);

      const response = await api.patch(
        "users/profile/",
        formData
      );

      const updatedProfile = response.data.profile;

      setProfile(updatedProfile);

      // Update Navbar user image immediately
      updateUser({
        profile_image: updatedProfile.profile_image,
        first_name: updatedProfile.first_name,
        last_name: updatedProfile.last_name,
        email: updatedProfile.email,
        mobile_no: updatedProfile.mobile_no,
      });

      setSelectedImage(null);

      setSuccess("Profile image uploaded successfully.");

    } catch (err) {

      console.error("Image upload error:", err);

      const errorData = err.response?.data;

      if (errorData && typeof errorData === "object") {
        const messages = Object.entries(errorData)
          .map(([field, message]) => {
            const detail = Array.isArray(message)
              ? message.join(", ")
              : message;

            return `${field}: ${detail}`;
          })
          .join(" | ");

        setError(messages || "Unable to upload image.");

      } else {
        setError("Unable to upload image.");
      }

    } finally {
      setUploadingImage(false);
    }
  };

  // Update profile information
  const handleSubmit = async (e) => {

    e.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {

      const response = await api.patch("users/profile/", {
        first_name: profile.first_name,
        last_name: profile.last_name,
        email: profile.email,
        mobile_no: profile.mobile_no,
      });

      const updatedProfile = response.data.profile;

      setProfile(updatedProfile);

      updateUser({
        first_name: updatedProfile.first_name,
        last_name: updatedProfile.last_name,
        email: updatedProfile.email,
        mobile_no: updatedProfile.mobile_no,
      });

      setSuccess(
        response.data.message ||
        "Profile updated successfully."
      );

    } catch (err) {

      console.error("Profile update error:", err);

      const errorData = err.response?.data;

      if (errorData && typeof errorData === "object") {

        const messages = Object.entries(errorData)
          .map(([field, message]) => {
            const detail = Array.isArray(message)
              ? message.join(", ")
              : message;

            return `${field}: ${detail}`;
          })
          .join(" | ");

        setError(messages || "Unable to update profile.");

      } else {
        setError("Unable to update profile.");
      }

    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary"></div>
        <p className="mt-3">Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="container py-5">

      {/* Page Header */}
      <div className="mb-4">
        <h2 className="fw-bold">My Profile</h2>
        <p className="text-muted">
          View and manage your personal information.
        </p>
      </div>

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

      <div className="row justify-content-center">

        {/* Profile Information Card */}
        <div className="col-lg-4 mb-4">

          <div className="card shadow-sm border-0 h-100">
            <div className="card-body text-center p-4">

              {/* Profile Image */}
              {imagePreview ? (

                <img
                  src={imagePreview}
                  alt="Profile"
                  className="rounded-circle mb-3 shadow-sm"
                  style={{
                    width: "130px",
                    height: "130px",
                    objectFit: "cover",
                    border: "4px solid #e9ecef",
                  }}
                />

              ) : (

                <div
                  className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center mx-auto mb-3"
                  style={{
                    width: "130px",
                    height: "130px",
                    fontSize: "45px",
                  }}
                >
                  {profile.username?.charAt(0)?.toUpperCase() || "U"}
                </div>

              )}

              <h4 className="fw-bold mb-1">
                {profile.first_name || profile.last_name
                  ? `${profile.first_name} ${profile.last_name}`.trim()
                  : profile.username}
              </h4>

              <p className="text-muted mb-3">
                @{profile.username}
              </p>

              <span className="badge bg-primary px-3 py-2 text-uppercase">
                {profile.role}
              </span>

              <hr />

              {/* Choose Profile Image */}
              <div className="text-start">

                <label className="form-label fw-semibold">
                  Change Profile Picture
                </label>

                <input
                  type="file"
                  className="form-control mb-3"
                  accept="image/*"
                  onChange={handleImageChange}
                />

                <small className="text-muted d-block mb-3">
                  Supported image files. Maximum size: 5 MB.
                </small>

                <button
                  type="button"
                  className="btn btn-success w-100"
                  onClick={handleImageUpload}
                  disabled={!selectedImage || uploadingImage}
                >
                  {uploadingImage ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Uploading...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-cloud-upload me-2"></i>
                      Upload Image
                    </>
                  )}
                </button>

              </div>

              <hr />

              <div className="text-start">

                <p className="mb-2">
                  <strong>Username:</strong> {profile.username}
                </p>

                <p className="mb-2">
                  <strong>Email:</strong> {profile.email || "Not provided"}
                </p>

                <p className="mb-0">
                  <strong>Mobile:</strong> {profile.mobile_no || "Not provided"}
                </p>

              </div>

            </div>
          </div>

        </div>

        {/* Edit Profile Form */}
        <div className="col-lg-8">

          <div className="card shadow-sm border-0">

            <div className="card-header bg-white p-3">
              <h5 className="fw-bold mb-0">
                Edit Profile Information
              </h5>
            </div>

            <div className="card-body p-4">

              <form onSubmit={handleSubmit}>

                <div className="row">

                  <div className="col-md-6 mb-3">
                    <label className="form-label">
                      First Name
                    </label>

                    <input
                      type="text"
                      name="first_name"
                      className="form-control"
                      value={profile.first_name || ""}
                      onChange={handleChange}
                      placeholder="Enter first name"
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label className="form-label">
                      Last Name
                    </label>

                    <input
                      type="text"
                      name="last_name"
                      className="form-control"
                      value={profile.last_name || ""}
                      onChange={handleChange}
                      placeholder="Enter last name"
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label className="form-label">
                      Username
                    </label>

                    <input
                      type="text"
                      className="form-control"
                      value={profile.username}
                      disabled
                    />

                    <small className="text-muted">
                      Username cannot be changed.
                    </small>
                  </div>

                  <div className="col-md-6 mb-3">
                    <label className="form-label">
                      Email Address
                    </label>

                    <input
                      type="email"
                      name="email"
                      className="form-control"
                      value={profile.email || ""}
                      onChange={handleChange}
                      placeholder="Enter email address"
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label className="form-label">
                      Mobile Number
                    </label>

                    <input
                      type="text"
                      name="mobile_no"
                      className="form-control"
                      value={profile.mobile_no || ""}
                      onChange={handleChange}
                      placeholder="Enter mobile number"
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label className="form-label">
                      User Role
                    </label>

                    <input
                      type="text"
                      className="form-control text-uppercase"
                      value={profile.role}
                      disabled
                    />

                    <small className="text-muted">
                      Role cannot be changed here.
                    </small>
                  </div>

                </div>

                <hr />

                <div className="d-flex justify-content-end">

                  <button
                    type="submit"
                    className="btn btn-primary px-4"
                    disabled={saving}
                  >
                    {saving ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Updating...
                      </>
                    ) : (
                      "Save Changes"
                    )}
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

export default Profile;
