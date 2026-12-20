import { useEffect, useState } from "react";
import api from "../../services/api";

function PaymentManagement() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [adminNotes, setAdminNotes] = useState({});
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      const response = await api.get("core/payment/");

      setPayments(
        Array.isArray(response.data)
          ? response.data
          : response.data.results || [],
      );
    } catch (error) {
      console.error("Payment fetch error:", error);
      setError("Failed to load payments.");
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (paymentId, status) => {
    const action = status === "approved" ? "approve" : "reject";

    if (!window.confirm(`Are you sure you want to ${action} this payment?`)) {
      return;
    }

    setProcessingId(paymentId);

    try {
      await api.patch(`core/payment/${paymentId}/review/`, {
        status: status,
        admin_note: adminNotes[paymentId] || "",
      });

      alert(`Payment ${action}d successfully!`);

      await fetchPayments();
    } catch (error) {
      console.error("Payment review error:", error);

      alert(error.response?.data?.detail || "Failed to update payment.");
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return <div className="container mt-4">Loading payments...</div>;
  }

  if (error) {
    return (
      <div className="container mt-4">
        <div className="alert alert-danger">{error}</div>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <h2 className="mb-4">Payment Management</h2>

      <div className="mb-3">
        <strong>Total Payments: </strong>
        {payments.length}
      </div>

      {payments.length === 0 ? (
        <div className="alert alert-info">No payment records found.</div>
      ) : (
        <div className="table-responsive">
          <table className="table table-bordered table-hover align-middle">
            <thead className="table-dark">
              <tr>
                <th>Student</th>
                <th>Course</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Sender Account</th>
                <th>Transaction Reference</th>
                <th>Date</th>
                <th>Status</th>
                <th>Admin Note</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id}>
                  <td>{payment.student?.username}</td>

                  <td>{payment.course_title}</td>

                  <td>৳{payment.amount}</td>

                  <td>{payment.payment_method.toUpperCase()}</td>

                  <td>{payment.sender_account}</td>

                  <td>{payment.transaction_reference}</td>

                  <td>{new Date(payment.created_at).toLocaleDateString()}</td>

                  <td>
                    <span
                      className={`badge ${
                        payment.status === "approved"
                          ? "bg-success"
                          : payment.status === "rejected"
                            ? "bg-danger"
                            : "bg-warning text-dark"
                      }`}
                    >
                      {payment.status.toUpperCase()}
                    </span>
                  </td>

                  <td style={{ minWidth: "160px" }}>
                    {payment.admin_note || "No note"}

                    {payment.status === "pending" && (
                      <textarea
                        className="form-control mt-2"
                        rows="2"
                        placeholder="Write admin note"
                        value={adminNotes[payment.id] || ""}
                        onChange={(e) =>
                          setAdminNotes({
                            ...adminNotes,
                            [payment.id]: e.target.value,
                          })
                        }
                      />
                    )}
                  </td>

                  <td style={{ minWidth: "170px" }}>
                    {payment.status === "pending" ? (
                      <div className="d-flex gap-2">
                        <button
                          className="btn btn-success btn-sm"
                          disabled={processingId === payment.id}
                          onClick={() => handleReview(payment.id, "approved")}
                        >
                          Approve
                        </button>

                        <button
                          className="btn btn-danger btn-sm"
                          disabled={processingId === payment.id}
                          onClick={() => handleReview(payment.id, "rejected")}
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span className="text-muted">Reviewed</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default PaymentManagement;
