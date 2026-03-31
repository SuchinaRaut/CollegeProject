import React, { useState, useRef, useEffect } from "react";
import { Navigate } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";
import CryptoJS from "crypto-js";
import axios from "axios";
import { FaPlus, FaTrash } from "react-icons/fa";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

import { useLocation, useNavigate } from "react-router-dom";

export default function RegisterEvent() {

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [statusError, setStatusError] = useState("");
  const [esewaData, setEsewaData] = useState(null);


  const esewaFormRef = useRef(null);
  const token = localStorage.getItem("authToken");
   if (!token) return <Navigate to="/register" replace />;
  const location = useLocation();
  const navigate = useNavigate();

  // Handle payment result from eSewa
 const paymentHandled = useRef(false);

    useEffect(() => {
      if (paymentHandled.current) return;

      const params = new URLSearchParams(location.search);
      const payment = params.get("payment");
      const rawId = params.get("eventRequestId");
      const eventRequestId = rawId?.split("?")[0];

      if (payment === "success" && eventRequestId) {
        paymentHandled.current = true;


        console.log("Calling payment-success API with:", eventRequestId);
        console.log("TOKEN:", token)

        const verifyPayment = async () => {
          try {
            await axios.post(
              "/api/eventReq/payment-success",
              { eventRequestId },
              { headers: { Authorization: `Bearer ${token}` } }
            );

            setSuccess(true);
            setStatusMsg(
              "Payment successful! Your event is now marked as paid and under review."
            );
            setStatusError("");
          } catch (err) {
            console.error("payment-success error:", err);
            setStatusError(
              "Payment verified, but failed to update event status."
            );
          }
        };

    verifyPayment();
  }
}, [location.search, token]);


  // After success, navigate to same page after 3 seconds
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => {
        navigate("/registerEvent", { replace: true });
        window.location.reload(); // ensure state is refreshed
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [success, navigate]);

  const [form, setForm] = useState({
    title: "",
    type: "",
    date: "",
    location: "",
    organizer: "",
    image: "",
    description: "",
    tickets: [{ name: "", price: "", quantity: "" }],
    transaction_uuid: uuidv4(),
  });

  // State for registration status and ticket info
  const [registrationInfo, setRegistrationInfo] = useState(null);
  // State for user's existing requests
  const [userRequests, setUserRequests] = useState([]);
  const [loadingUserRequests, setLoadingUserRequests] = useState(true);

  // Fetch user's event requests on mount
  useEffect(() => {
    const fetchUserRequests = async () => {
      try {
        setLoadingUserRequests(true);
        const res = await axios.get('/api/eventReq/my', {
          headers: { Authorization: `Bearer ${token}` }
        });
        // Only show pending or approved
        setUserRequests((res.data.requests || []).filter(r => r.adminStatus === 'PENDING' || r.adminStatus === 'APPROVED'));
      } catch (err) {
        setUserRequests([]);
      } finally {
        setLoadingUserRequests(false);
      }
    };
    if (token) fetchUserRequests();
  }, [token]);

  /* ---------------- HANDLERS ---------------- */

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleTicketChange = (i, field, value) => {
    const tickets = [...form.tickets];
    tickets[i][field] =
      field === "price" || field === "quantity"
        ? value === "" ? "" : Number(value)
        : value;
    setForm({ ...form, tickets });
  };


  const addTicket = () =>
    setForm({
      ...form,
      tickets: [...form.tickets, { name: "", price: "", quantity: "" }],
    });

  const removeTicket = (i) =>
    setForm({
      ...form,
      tickets: form.tickets.filter((_, idx) => idx !== i),
    });

  /* ---------------- SUBMIT ---------------- */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg("");
    setStatusError("");

    const errs = {};

    if (!form.title) errs.title = true;
    if (!form.type) errs.type = true;
    if (!form.date) errs.date = true;
    if (!form.location) errs.location = true;
    if (!form.organizer) errs.organizer = true;
    if (!form.image) errs.image = true;
    if (!form.description) errs.description = true;

    form.tickets.forEach((t, i) => {
      if (!t.name || t.price <= 0 || t.quantity <= 0) {
        errs[`ticket-${i}`] = true;
      }
    });

    setErrors(errs);
    if (Object.keys(errs).length) return;

    try {
      setLoading(true);

      const transaction_uuid = form.transaction_uuid;

      const res = await axios.post(
        "/api/eventReq",
        { ...form, postingFee: 2000, transaction_uuid },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const eventRequest = res.data.request;

      setStatusMsg("Event submitted! Redirecting to payment...");

      const total_amount = "2000";
      const product_code = "EPAYTEST";
      const secret = "8gBm/:&EnhH.1/q";

      const hashString = `total_amount=${total_amount},transaction_uuid=${transaction_uuid},product_code=${product_code}`;
      const signature = CryptoJS.enc.Base64.stringify(
        CryptoJS.HmacSHA256(hashString, secret)
      );

      setEsewaData({
        amount: total_amount,
        tax_amount: "0",
        total_amount,
        transaction_uuid,
        product_code,
        product_service_charge: "0",
        product_delivery_charge: "0",
        signed_field_names: "total_amount,transaction_uuid,product_code",
        signature,
        success_url: `http://localhost:5173/registerEvent?payment=success&eventRequestId=${eventRequest._id}`,
        failure_url: `http://localhost:5173/registerEvent?payment=failed&eventRequestId=${eventRequest._id}`,
      });

      setTimeout(() => esewaFormRef.current?.submit(), 100);
    } catch (err) {
      setStatusError("Event submission failed");
    } finally {
      setLoading(false);
    }
  };

return (
  <>
    <Header />

    <div className="min-h-screen bg-linear-to-br from-gray-100 to-gray-200 p-6 flex justify-center items-start">
      {!success ? (
        <div className="w-full max-w-3xl">
          {/* Show user's existing requests if any */}
          <div className="mb-8">
            <h3 className="text-xl font-semibold mb-2 text-blue-900">Your Pending/Approved Event Requests</h3>
            {loadingUserRequests ? (
              <div className="text-gray-500">Loading your requests...</div>
            ) : userRequests.length === 0 ? (
              <div className="text-gray-500">No pending or approved requests found.</div>
            ) : (
              <div className="overflow-x-auto mb-4">
                <table className="min-w-full text-sm border">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="p-2 text-left">Title</th>
                      <th className="p-2">Date</th>
                      <th className="p-2">Status</th>
                      <th className="p-2">Payment</th>
                      <th className="p-2">Tickets</th>
                    </tr>
                  </thead>
                  <tbody>
                    {userRequests.map(req => (
                      <tr key={req._id} className="border-t">
                        <td className="p-2 font-medium">{req.title}</td>
                        <td className="p-2">{req.date ? new Date(req.date).toLocaleDateString() : ''}</td>
                        <td className="p-2">{req.adminStatus}</td>
                        <td className="p-2">{req.paymentStatus}</td>
                        <td className="p-2">
                          {req.tickets.map((t, i) => (
                            <div key={i}>
                              {t.name}: {t.quantity} purchased
                              {typeof t.sold !== 'undefined' && typeof t.remaining !== 'undefined' && (
                                <span className="ml-2 text-xs text-gray-600">(Sold: {t.sold}, Remaining: {t.remaining})</span>
                              )}
                            </div>
                          ))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          <form
            onSubmit={handleSubmit}
            className="bg-white w-full p-8 rounded-2xl shadow-lg space-y-4"
          >
            <h2 className="text-3xl font-bold text-gray-800 mb-2">
              Event Request Form(Price:2000 fixed)
            </h2>
            
            <p className="text-gray-500 mb-6">
              Fill in the details to submit your event for approval
            </p>

            {statusMsg && (
              <div className="text-green-600 font-medium mb-2">{statusMsg}</div>
            )}
            {statusError && (
              <div className="text-red-600 font-medium mb-2">{statusError}</div>
            )}


            <input
              className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              name="title"
              placeholder="Event Title"
              value={form.title}
              onChange={handleChange}
              style={errors.title ? { borderColor: 'red' } : {}}
            />

            <input
              className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              name="organizer"
              placeholder="Organizer"
              value={form.organizer}
              onChange={handleChange}
              style={errors.organizer ? { borderColor: 'red' } : {}}
            />

            <input
              className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              name="image"
              placeholder="Image URL"
              value={form.image}
              onChange={handleChange}
              style={errors.image ? { borderColor: 'red' } : {}}
            />

            <select
              className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              name="type"
              onChange={handleChange}
              value={form.type}
              style={errors.type ? { borderColor: 'red' } : {}}
            >
              <option value="">Select Event Type</option>
              <option>Business</option>
              <option>Conference</option>
              <option>Exhibition</option>
              <option>Online Event</option>
              <option>Party</option>
              <option>Music</option>
            </select>

            <input
              className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              type="date"
              name="date"
              onChange={handleChange}
              value={form.date}
              style={errors.date ? { borderColor: 'red' } : {}}
            />

            <input
              className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              name="location"
              placeholder="Location"
              onChange={handleChange}
              value={form.location}
              style={errors.location ? { borderColor: 'red' } : {}}
            />

            <textarea
              className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              name="description"
              placeholder="Description"
              rows={4}
              onChange={handleChange}
              value={form.description}
              style={errors.description ? { borderColor: 'red' } : {}}
            />

            <h3 className="mt-6 font-semibold text-lg text-gray-700">
              Ticket Details
            </h3>

            {form.tickets.map((t, i) => (
              <div
                key={i}
                className="flex flex-col md:flex-row gap-2 p-4 border rounded-lg bg-gray-50"
              >
                <input
                  className="flex-1 border rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500"
                  placeholder="Ticket Name"
                  value={t.name}
                  onChange={(e) => handleTicketChange(i, "name", e.target.value)}
                  style={errors[`ticket-${i}`] ? { borderColor: 'red' } : {}}
                />
                <input
                  className="w-full md:w-32 border rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500"
                  type="number"
                  placeholder="Price"
                  value={t.price}
                  onChange={(e) => handleTicketChange(i, "price", e.target.value)}
                  style={errors[`ticket-${i}`] ? { borderColor: 'red' } : {}}
                />
                <input
                  className="w-full md:w-24 border rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500"
                  type="number"
                  placeholder="Qty"
                  value={t.quantity}
                  onChange={(e) => handleTicketChange(i, "quantity", e.target.value)}
                  style={errors[`ticket-${i}`] ? { borderColor: 'red' } : {}}
                />
                <button
                  type="button"
                  onClick={() => removeTicket(i)}
                  className="text-red-500 hover:text-red-700 flex items-center justify-center"
                >
                  <FaTrash />
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={addTicket}
              className="flex items-center gap-2 text-blue-700 font-medium hover:underline"
            >
              <FaPlus /> Add another ticket
            </button>

            <button
              disabled={loading}
              className="mt-6 w-full bg-blue-900 hover:bg-blue-800 disabled:opacity-60 text-white py-3 rounded-xl font-semibold transition"
            >
              {loading ? "Submitting..." : "Submit Event"}
            </button>

            {/* Render eSewa payment form if esewaData is set */}
            {esewaData && (
              <form
                ref={esewaFormRef}
                action="https://rc-epay.esewa.com.np/api/epay/main/v2/form"
                method="POST"
                style={{ display: "none" }}
              >
                {Object.entries(esewaData).map(([key, value]) => (
                  <input key={key} type="hidden" name={key} value={value} />
                ))}
              </form>
            )}
          </form>
        </div>
      ) : (
        <div className="bg-white p-10 rounded-2xl shadow-lg text-center max-w-md">
          <h2 className="text-3xl font-bold text-green-600 mb-2">
            {statusMsg ? "✅ Payment Success" : "🎉 Event Submitted!"}
          </h2>
          <p className="text-gray-600">
            {statusMsg
              ? statusMsg
              : "Your event request has been sent for review."}
          </p>
          {statusError && (
            <p className="text-red-600 mt-4">{statusError}</p>
          )}

          {/* Registration status and ticket info */}
          {registrationInfo && (
            <div className="mt-6 text-left">
              <h3 className="font-semibold text-lg mb-2 text-blue-900">Registration Status</h3>
              <div className="mb-2">
                <span className="font-medium">Status:</span> {registrationInfo.adminStatus}
              </div>
              <div className="mb-2">
                <span className="font-medium">Payment:</span> {registrationInfo.paymentStatus}
              </div>
              <div className="mb-2">
                <span className="font-medium">Event:</span> {registrationInfo.title}
              </div>
              <div className="mb-2">
                <span className="font-medium">Date:</span> {registrationInfo.date ? new Date(registrationInfo.date).toLocaleDateString() : ''}
              </div>
              <div className="mb-2">
                <span className="font-medium">Location:</span> {registrationInfo.location}
              </div>
              <div className="mb-2">
                <span className="font-medium">Tickets:</span>
                <ul className="ml-4 mt-1">
                  {registrationInfo.tickets.map((t, i) => (
                    <li key={i}>
                      {t.name}: {t.quantity} purchased
                      {typeof t.sold !== 'undefined' && typeof t.remaining !== 'undefined' && (
                        <span className="ml-2 text-sm text-gray-600">(Sold: {t.sold}, Remaining: {t.remaining})</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      )}
    </div>

    <Footer />
  </>
);

}
