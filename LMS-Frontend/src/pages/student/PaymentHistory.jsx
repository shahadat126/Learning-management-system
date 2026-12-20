
import { useEffect, useState } from "react";
import api from "../../services/api";

function PaymentHistory() {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchPayments();
    }, []);

    const fetchPayments = async () => {
        try {
            const response = await api.get("core/payment/");
            setPayments(
                Array.isArray(response.data)
                    ? response.data
                    : response.data.results || []
            );
        } catch (error) {
            console.error("Payment history error:", error);
            setError("Failed to load payment history.");
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case "approved":
                return "bg-success";
            case "rejected":
                return "bg-danger";
            default:
                return "bg-warning text-dark";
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
            <h2 className="mb-4">Payment History</h2>

            {payments.length === 0 ? (
                <div className="alert alert-info">
                    You have no payment records yet.
                </div>
            ) : (
                <div className="table-responsive">
                    <table className="table table-bordered table-hover">
                        <thead className="table-dark">
                            <tr>
                                <th>Course</th>
                                <th>Amount</th>
                                <th>Method</th>
                                <th>Sender Account</th>
                                <th>Transaction Reference</th>
                                <th>Date</th>
                                <th>Status</th>
                                <th>Admin Note</th>
                            </tr>
                        </thead>

                        <tbody>
                            {payments.map((payment) => (
                                <tr key={payment.id}>
                                    <td>{payment.course_title}</td>
                                    <td>৳{payment.amount}</td>
                                    <td>
                                        {payment.payment_method.toUpperCase()}
                                    </td>
                                    <td>{payment.sender_account}</td>
                                    <td>{payment.transaction_reference}</td>
                                    <td>
                                        {new Date(
                                            payment.created_at
                                        ).toLocaleDateString()}
                                    </td>
                                    <td>
                                        <span
                                            className={`badge ${getStatusBadge(
                                                payment.status
                                            )}`}
                                        >
                                            {payment.status.toUpperCase()}
                                        </span>
                                    </td>
                                    <td>
                                        {payment.admin_note || "No note"}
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

export default PaymentHistory;
