import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";

export default function EventRegistrations() {
  const { eventId } = useParams();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const token = localStorage.getItem("adminToken");
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState("");
  useEffect(() => {
    // resolve eventId from route param or query string
    const resolvedEventId = eventId || new URLSearchParams(window.location.search).get('eventId');
    if (!resolvedEventId) {
      // no eventId — load events so admin can pick one
      fetchEvents();
      setRegistrations([]);
      return;
    }

    fetchRegistrations(resolvedEventId);
  }, [eventId]);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/events', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setEvents(res.data || []);
      setError('');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  const fetchRegistrations = async (resolvedId) => {
    try {
      setLoading(true);
      const idToUse = resolvedId || eventId;
      console.log('Fetching registrations for eventId=', idToUse);
      const res = await axios.get(`/api/registration/${idToUse}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRegistrations(res.data.registrations || []);
      setError("");
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || err.message || "Failed to load registrations");
    } finally {
      setLoading(false);
    }
  };

  const handleLoadForSelected = () => {
    if (!selectedEventId) {
      setError('Please select an event');
      return;
    }
    setError('');
    fetchRegistrations(selectedEventId);
  };

  const approveRegistration = async (registrationId) => {
    try {
      const res = await axios.put(`/api/registration/approve/${registrationId}`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert(res.data.message || "Registration confirmed");
      // refresh list for current event
      fetchRegistrations(selectedEventId || new URLSearchParams(window.location.search).get('eventId') || eventId);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to approve registration");
    }
  };

  if (loading) return <p className="text-center mt-10">Loading...</p>;
  if (error && events.length === 0) return <p className="text-red-500 text-center mt-10">{error}</p>;



  // Always show event selector if events exist
  if (events.length > 0) {
    const eventSelected = eventId || selectedEventId;
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold mb-4">Select Event</h2>
        <p className="mb-4">Choose an event to view registrations.</p>
        <div className="flex items-center gap-3">
          <select
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            className="p-2 border rounded"
          >
            <option value="">-- Select an event --</option>
            {events.map(ev => (
              <option key={ev._id} value={ev._id}>{ev.title}</option>
            ))}
          </select>
          <button onClick={handleLoadForSelected} className="bg-blue-600 text-white px-4 py-2 rounded">Load</button>
        </div>
        {error && <p className="text-red-500 mt-4">{error}</p>}
        {/* Show message if an event is selected and there are no registrations */}
        {eventSelected && registrations.length === 0 && !loading && !error && (
          <p className="text-center mt-10">No tickets purchased for this event.</p>
        )}
        {/* If there are registrations, show the table below (handled by return at bottom) */}
        {eventSelected && registrations.length > 0 && (
          <div className="mt-8">
            {/* Render the registrations table here by calling a function or moving the table code into a component */}
            {/* We'll render the table below by falling through to the main return */}
          </div>
        )}
      </div>
    );
  }


  if (error) return <p className="text-red-500 text-center mt-10">{error}</p>;
  if (registrations.length === 0) return null;

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">Registrations</h2>
      <p className="mb-4 font-medium">Total Registrations: {registrations.length}</p>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 bg-white shadow rounded-lg">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ticket Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Price</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Paid</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {registrations.map((r) => (
              <tr key={r._id}>
                <td className="px-6 py-4">{r.userId.name}</td>
                <td className="px-6 py-4">{r.userId.email}</td>
                <td className="px-6 py-4">{r.ticketType}</td>
                <td className="px-6 py-4">{r.quantity}</td>
                <td className="px-6 py-4">Rs. {r.totalPrice}</td>
                {/* Paid column: show Yes if status is Confirmed or Pending (assuming payment is required for registration), else No */}
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded text-white ${
                    r.status === "Confirmed" || r.status === "Pending"
                      ? "bg-green-600"
                      : "bg-red-500"
                  }`}>
                    {r.status === "Confirmed" || r.status === "Pending" ? "Yes" : "No"}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`px-2 py-1 rounded text-white ${
                      r.status === "Confirmed" ? "bg-green-600" :
                      r.status === "Pending" ? "bg-yellow-500" :
                      "bg-red-500"
                    }`}
                  >
                    {r.status}
                  </span>
                </td>
                <td className="px-6 py-4">
                  {r.status === "Pending" && (
                    <button
                      onClick={() => approveRegistration(r._id)}
                      className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 transition"
                    >
                      Approve
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
