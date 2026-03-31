import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function MyEventBookingStatus({ eventId }) {
  const [myBooking, setMyBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem('authToken');

  useEffect(() => {
    if (!token || !eventId) return;
    axios.get('/api/booking/my', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        const bookings = res.data.bookings || [];
        const found = bookings.find(b => b.event && (b.event._id === eventId || b.event === eventId));
        setMyBooking(found || null);
      })
      .catch(() => setMyBooking(null))
      .finally(() => setLoading(false));
  }, [eventId, token]);

  if (!token) return null;
  if (loading) return <div className="text-gray-500 text-sm">Loading booking status...</div>;
  if (!myBooking) return <div className="text-gray-500 text-sm">No booking found for you.</div>;
  return (
    <div className="mt-4 p-3 rounded bg-blue-50 border border-blue-200">
      <div className="font-semibold">Your Booking Status:</div>
      <div>Status: <span className={
        myBooking.status === 'Confirmed' ? 'text-green-700 font-bold' :
        myBooking.status === 'Rejected' ? 'text-red-700 font-bold' :
        'text-yellow-700 font-bold'
      }>{myBooking.status}</span></div>
      <div>Tickets: {myBooking.tickets.map((t, i) => `${t.type || t.name}: ${t.quantity}`).join(', ')}</div>
    </div>
  );
}
