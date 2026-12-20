
import { useEffect, useState } from "react";
import { jsPDF } from "jspdf";
import api from "../../services/api";

function StudentCertificates() {
    const [certificates, setCertificates] = useState([]);
    const [selectedCertificate, setSelectedCertificate] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch student's certificates
    const fetchCertificates = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("core/certificate/");

            setCertificates(response.data);
        } catch (err) {
            console.error("Certificate fetch error:", err);

            setError(
                err.response?.data?.detail ||
                "Failed to load certificates."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCertificates();
    }, []);

    // Fetch certificate details
    const handleViewCertificate = async (enrollmentId) => {
        try {
            setError("");

            const response = await api.get(
                `core/certificate/${enrollmentId}/`
            );

            setSelectedCertificate(response.data);
        } catch (err) {
            console.error("Certificate detail error:", err);

            setError(
                err.response?.data?.detail ||
                "Failed to load certificate details."
            );
        }
    };

    // Download Certificate as PDF
    const handleDownloadCertificate = () => {

        if (!selectedCertificate) {
            return;
        }

        const certificate = selectedCertificate;

        // Create landscape A4 PDF
        const doc = new jsPDF({
            orientation: "landscape",
            unit: "mm",
            format: "a4",
        });

        const pageWidth = 297;
        const pageHeight = 210;

        // Outer border
        doc.setDrawColor(30, 64, 175);
        doc.setLineWidth(1.5);
        doc.rect(8, 8, pageWidth - 16, pageHeight - 16);

        // Inner border
        doc.setDrawColor(180, 150, 70);
        doc.setLineWidth(0.7);
        doc.rect(13, 13, pageWidth - 26, pageHeight - 26);

        // LMS heading
        doc.setTextColor(30, 64, 175);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(22);

        doc.text("LMS", pageWidth / 2, 32, {
            align: "center",
        });

        // Certificate title
        doc.setTextColor(40, 40, 40);
        doc.setFont("times", "bold");
        doc.setFontSize(27);

        doc.text(
            "CERTIFICATE OF COMPLETION",
            pageWidth / 2,
            52,
            { align: "center" }
        );

        // Decorative line
        doc.setDrawColor(180, 150, 70);
        doc.setLineWidth(0.8);
        doc.line(75, 59, 222, 59);

        // Award text
        doc.setFont("times", "normal");
        doc.setFontSize(15);

        doc.text(
            "This certificate is proudly awarded to",
            pageWidth / 2,
            75,
            { align: "center" }
        );

        // Student name
        doc.setFont("times", "bold");
        doc.setFontSize(25);
        doc.setTextColor(30, 64, 175);

        const studentLines = doc.splitTextToSize(
            certificate.student_name,
            230
        );

        doc.text(studentLines, pageWidth / 2, 91, {
            align: "center",
        });

        // Course completion text
        doc.setTextColor(40, 40, 40);
        doc.setFont("times", "normal");
        doc.setFontSize(15);

        doc.text(
            "For successfully completing the course",
            pageWidth / 2,
            113,
            { align: "center" }
        );

        // Course name
        doc.setFont("times", "bold");
        doc.setFontSize(21);
        doc.setTextColor(22, 130, 75);

        const courseLines = doc.splitTextToSize(
            certificate.course_title,
            240
        );

        doc.text(courseLines, pageWidth / 2, 128, {
            align: "center",
        });

        // Instructor
        doc.setTextColor(40, 40, 40);
        doc.setFont("times", "normal");
        doc.setFontSize(12);

        doc.text(
            `Instructor: ${certificate.instructor_name}`,
            pageWidth / 2,
            153,
            { align: "center" }
        );

        // Total mark
        doc.text(
            `Total Mark: ${certificate.total_mark}`,
            pageWidth / 2,
            162,
            { align: "center" }
        );

        // Completion date
        const completionDate = certificate.updated_at
            ? new Date(certificate.updated_at).toLocaleDateString("en-GB")
            : "Not available";

        doc.setFontSize(11);

        doc.text(
            `Completed on: ${completionDate}`,
            pageWidth / 2,
            172,
            { align: "center" }
        );

        // Certificate ID
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);

        doc.text(
            `Certificate ID: LMS-${certificate.id}`,
            pageWidth / 2,
            188,
            { align: "center" }
        );

        // Download PDF
        doc.save(`LMS-Certificate-${certificate.id}.pdf`);
    };

    if (loading) {
        return (
            <div className="container mt-5 text-center">
                <div className="spinner-border text-primary"></div>
                <p className="mt-2">Loading certificates...</p>
            </div>
        );
    }

    return (
        <div className="container py-4">

            <h2 className="mb-4">
                My Certificates
            </h2>

            {error && (
                <div className="alert alert-danger">
                    {error}
                </div>
            )}

            {certificates.length === 0 ? (
                <div className="alert alert-info">
                    You have no certificates yet.
                    Complete a course to receive your certificate.
                </div>
            ) : (
                <div className="row">

                    {certificates.map((certificate) => (
                        <div
                            className="col-md-6 col-lg-4 mb-4"
                            key={certificate.id}
                        >
                            <div className="card h-100 shadow-sm">

                                <div className="card-body">

                                    <h5 className="card-title">
                                        {certificate.course_title}
                                    </h5>

                                    <p className="text-muted mb-2">
                                        Student: {certificate.student_name}
                                    </p>

                                    <p className="mb-2">
                                        Instructor: {
                                            certificate.instructor_name
                                        }
                                    </p>

                                    <p className="mb-2">
                                        Progress: {certificate.progress}%
                                    </p>

                                    <span className="badge bg-success mb-3">
                                        Certificate Eligible
                                    </span>

                                    <button
                                        className="btn btn-primary w-100"
                                        onClick={() =>
                                            handleViewCertificate(
                                                certificate.id
                                            )
                                        }
                                    >
                                        View Certificate
                                    </button>

                                </div>
                            </div>
                        </div>
                    ))}

                </div>
            )}

            {/* Certificate Details */}
            {selectedCertificate && (
                <div className="card shadow mt-4 border-primary">

                    <div className="card-body text-center p-4">

                        <h3 className="text-primary mb-3">
                            Certificate of Completion
                        </h3>

                        <p>This certificate is awarded to</p>

                        <h2>
                            {selectedCertificate.student_name}
                        </h2>

                        <p>For successfully completing</p>

                        <h4 className="text-success">
                            {selectedCertificate.course_title}
                        </h4>

                        <p className="mt-3">
                            Instructor: {
                                selectedCertificate.instructor_name
                            }
                        </p>

                        <p>
                            Total Mark: {
                                selectedCertificate.total_mark
                            }
                        </p>

                        <p className="text-muted">
                            Completed on: {
                                new Date(
                                    selectedCertificate.updated_at
                                ).toLocaleDateString()
                            }
                        </p>

                        <p>
                            Certificate ID: LMS-{selectedCertificate.id}
                        </p>

                        <button
                            className="btn btn-success mt-3 me-2"
                            onClick={handleDownloadCertificate}
                        >
                            <i className="bi bi-download me-2"></i>
                            Download Certificate
                        </button>

                        <button
                            className="btn btn-secondary mt-3"
                            onClick={() => setSelectedCertificate(null)}
                        >
                            Close
                        </button>

                    </div>
                </div>
            )}

        </div>
    );
}

export default StudentCertificates;
