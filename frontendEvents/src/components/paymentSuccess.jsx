import { useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";

export default function PaymentSuccess() {
  const [search] = useSearchParams();
  const dataQuery = search.get("data");
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // Parse payment data
    let resObj = {};
    try {
      if (dataQuery) {
        const resData = atob(dataQuery);
        resObj = JSON.parse(resData);
        setData(resObj);
      }
    } catch (e) {
      setError("Invalid payment data");
      setLoading(false);
      return;
    }

    // Get registration info from localStorage
    const eventId = localStorage.getItem("lastEventId");
    const ticketType = localStorage.getItem("lastTicketType");
    const quantity = localStorage.getItem("lastQuantity");
    const token = localStorage.getItem("authToken");

    if (!eventId || !ticketType || !quantity || !token) {
      setError("Missing registration info. Please try again.");
      setLoading(false);
      return;
    }

    // Create registration in backend
    fetch(`/api/registration/${eventId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ ticketType, quantity: Number(quantity) }),
    })
      .then(async (res) => {
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.message || "Registration failed");
        }
        // Registration successful, clear localStorage
        localStorage.removeItem("lastEventId");
        localStorage.removeItem("lastTicketType");
        localStorage.removeItem("lastQuantity");
        setLoading(false);
        setTimeout(() => {
          window.location.href = "/myTickets";
        }, 1200);
      })
      .catch((err) => {
        setError(err.message || "Registration failed");
        setLoading(false);
      });
    // eslint-disable-next-line
  }, [search]);

  return (
    <div className="flex h-screen items-center justify-center">
      <div className="text-3xl font-bold text-green-600">
        {loading && "Processing registration..."}
        {!loading && !error && (
          <>
            ✅ Payment Successful {data.total_amount}
            <br />
            Registration complete! Redirecting...
          </>
        )}
        {error && <span className="text-red-500">{error}</span>}
      </div>
    </div>
  );
}
