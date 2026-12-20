import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";

function PaymentForm() {
  const { enrollmentId } = useParams();
  const navigate = useNavigate();

  const [paymentMethod, setPaymentMethod] = useState("bkash");
  const [senderAccount, setSenderAccount] = useState("");
  const [transactionReference, setTransactionReference] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handlePayment = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setMessage("");
      setError("");

      const response = await api.post("core/payment/", {
        enrollment: Number(enrollmentId),
        payment_method: paymentMethod,
        sender_account: senderAccount,
        transaction_reference: transactionReference,
      });

      console.log("Payment response:", response.data);

      setMessage(
        "Payment information submitted successfully! Waiting for admin approval.",
      );

      setTimeout(() => {
        navigate("/student/courses");
      }, 2000);
    } catch (error) {
      console.error("Payment error:", error);
      console.log("Backend response:", error.response?.data);
      console.log("HTTP status:", error.response?.status);

      const errorData = error.response?.data;

      setError(
        typeof errorData === "object"
          ? JSON.stringify(errorData)
          : error.message,
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5">
      <div className="card shadow">
        <div className="card-body p-4">
          <h3 className="mb-4">Manual Payment</h3>

          {message && <div className="alert alert-success">{message}</div>}

          {error && <div className="alert alert-danger">{error}</div>}

          <form onSubmit={handlePayment}>
            <div className="mb-3">
              <label className="form-label">Payment Method</label>

              <select
                className="form-select"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option value="bkash">bKash</option>
                <option value="nagad">Nagad</option>
                <option value="bank">Bank Transfer</option>
              </select>
            </div>

            <div className="mb-3">
              <label className="form-label">Sender Account Number</label>

              <input
                type="text"
                className="form-control"
                value={senderAccount}
                onChange={(e) => setSenderAccount(e.target.value)}
                placeholder="Enter your payment account"
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Transaction Reference</label>

              <input
                type="text"
                className="form-control"
                value={transactionReference}
                onChange={(e) => setTransactionReference(e.target.value)}
                placeholder="Enter transaction ID/reference"
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? "Submitting..." : "Submit Payment"}
            </button>

            <button
              type="button"
              className="btn btn-secondary ms-2"
              onClick={() => navigate("/student/courses")}
            >
              Cancel
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default PaymentForm;
