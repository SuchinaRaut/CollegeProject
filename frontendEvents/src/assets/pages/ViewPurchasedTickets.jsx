import React, { useEffect, useState } from "react";
import Footer from "../../components/Footer";
import Header from "../../components/Header";
import jsPDF from "jspdf";

export default function MyTickets() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [userName, setUserName] = useState("");
  const [downloadMsg, setDownloadMsg] = useState("");

  // Prefer the single-token key used elsewhere in the app, fall back to legacy `user` object
  const token = localStorage.getItem("authToken") || JSON.parse(localStorage.getItem("user"))?.token;

  useEffect(() => {
    fetchMyTickets();
    // Get username from localStorage
    const user = JSON.parse(localStorage.getItem("user")) || {};
    setUserName(user.name || "Guest");
  }, []);

  const fetchMyTickets = async () => {
    try {
      if (!token) {
        throw new Error('Not authenticated. Please log in.');
      }

      const res = await fetch("/api/registration/my-tickets", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      console.log("API response:", data); // check what comes from backend

      if (!res.ok) {
        // surface structured errors from the backend middleware
        const msg = data?.message || data?.title || 'Failed to fetch tickets';
        throw new Error(msg);
      }

      setTickets(data.tickets || []);
    } catch (err) {
      setError(err.message || "Failed to load tickets");
    } finally {
      setLoading(false);
    }
  };

  const exportTicket = (ticket) => {
    const doc = new jsPDF();
    // ...existing code...
    const eventTitle = ticket.eventId?.title || "Unknown Event";
    // ...existing code...
    const fileName = `${eventTitle}_${userName}_Ticket.pdf`;
    doc.save(fileName);
    setDownloadMsg("Ticket downloaded successfully!");
    setTimeout(() => setDownloadMsg(""), 3000);
  };

  if (loading) return <p className="text-center mt-10">Loading...</p>;
  if (error) return <p className="text-red-500 text-center">{error}</p>;

  return (
    <>
      <Header />
      <div className="max-w-6xl mx-auto p-6">
        <h2 className="text-2xl font-bold mb-6">🎫 My Tickets</h2>
        {downloadMsg && (
          <div className="mb-4 p-3 rounded bg-green-100 text-green-700 text-center font-semibold shadow">
            {downloadMsg}
          </div>
        )}
        {tickets.length === 0 ? (
          <p>No tickets purchased yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-3 border">Event</th>
                  <th className="p-3 border">Type</th>
                  <th className="p-3 border">Ticket</th>
                  <th className="p-3 border">Qty</th>
                  <th className="p-3 border">Total</th>
                  <th className="p-3 border">Status</th>
                  <th className="p-3 border">Action</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((t) => (
                  <tr key={t._id} className="text-center">
                    <td className="border p-2">{t.eventId?.title || "Unknown"}</td>
                    <td className="border p-2">{t.eventId?.type || "-"}</td>
                    <td className="border p-2">{t.ticketType}</td>
                    <td className="border p-2">{t.quantity}</td>
                    <td className="border p-2">Rs. {t.totalPrice}</td>
                    <td className="border p-2">
                      <span
                        className={`px-2 py-1 rounded text-white ${
                          t.status === "Confirmed" ? "bg-green-600" : "bg-yellow-500"
                        }`}
                      >
                        {t.status}
                      </span>
                    </td>
                    <td className="border p-2">
                      <button
                        onClick={() => exportTicket(t)}
                        disabled={t.status !== "Confirmed"}
                        className={`px-4 py-2 rounded text-white transition ${
                          t.status === "Confirmed"
                            ? "bg-blue-600 hover:bg-blue-700"
                            : "bg-gray-400 cursor-not-allowed"
                        }`}
                      >
                        Export PDF
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <Footer />
    </>
  );
}
