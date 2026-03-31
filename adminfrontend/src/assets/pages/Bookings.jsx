import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState("");

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const res = await axios.get('/api/booking/all', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBookings(res.data.bookings || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async (bookingId) => {
    if (!window.confirm('Confirm this booking?')) return;
    try {
      const token = localStorage.getItem('adminToken');
      await axios.put(`/api/booking/${bookingId}/confirm`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setActionMsg('Booking confirmed and ticket quantity updated.');
      fetchBookings();
    } catch (err) {
      setActionMsg('Failed to confirm booking.');
      console.error(err);
    }
  };

  const handleReject = async (bookingId) => {
    if (!window.confirm('Reject this booking?')) return;
    try {
      const token = localStorage.getItem('adminToken');
      await axios.put(`/api/booking/${bookingId}/reject`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setActionMsg('Booking rejected.');
      fetchBookings();
    } catch (err) {
      setActionMsg('Failed to reject booking.');
      console.error(err);
    }
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-3xl font-bold mb-6 text-blue-900">All Bookings</h1>
      {actionMsg && (
        <div className="mb-4 p-2 rounded bg-green-100 text-green-700 text-center font-semibold shadow">
          {actionMsg}
        </div>
      )}
      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3 text-left">User</th>
                <th className="p-3">Event</th>
                <th className="p-3">Tickets</th>
                <th className="p-3">Status</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map(booking => (
                <tr key={booking._id} className="border-t">
                  <td className="p-3">{booking.user?.name || booking.user?.email || 'N/A'}</td>
                  <td className="p-3">{booking.event?.title || 'N/A'}</td>
                  <td className="p-3">
                    {booking.tickets.map((t, i) => (
                      <div key={i}>{t.name || t.type}: {t.quantity} x Rs.{t.price}</div>
                    ))}
                  </td>
                  <td className="p-3">{booking.status || 'Booked'}</td>
                  <td className="p-3">
                    {booking.status === 'Booked' && (
                      <>
                        <button
                          className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700 mr-2"
                          onClick={() => handleConfirm(booking._id)}
                        >
                          Confirm
                        </button>
                        <button
                          className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                          onClick={() => handleReject(booking._id)}
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {booking.status === 'Confirmed' && <span className="text-green-700 font-semibold">Confirmed</span>}
                    {booking.status === 'Rejected' && <span className="text-red-700 font-semibold">Rejected</span>}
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
