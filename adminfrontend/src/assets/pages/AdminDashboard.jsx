
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { FaCalendarAlt, FaUsers, FaTicketAlt } from 'react-icons/fa';
import { Link } from 'react-router-dom';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalEvents: 0,
    totalRegistrations: 0,
    totalTicketsSold: 0,
    tickets: []
  });
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const token = localStorage.getItem('adminToken');
        const res = await axios.get('/api/registration/dashboard', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setStats(res.data.stats);
        setEvents(res.data.events);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    async function fetchBookings() {
      try {
        const token = localStorage.getItem('adminToken');
        const res = await axios.get('/api/booking/all', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setBookings(res.data.bookings || []);
      } catch (err) {
        setBookings([]);
      } finally {
        setLoadingBookings(false);
      }
    }
    fetchData();
    fetchBookings();
  }, []);

  return (
    <>
      <div className="min-h-screen flex bg-gray-100">
       
        {/* MAIN CONTENT */}
        <main className="flex-1 p-6">
          {/* TOP STATS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="bg-white p-6 rounded-lg shadow flex items-center">
              <FaCalendarAlt className="text-3xl text-blue-900 mr-4" />
              <div>
                <p className="text-gray-500">Total Events</p>
                <p className="text-2xl font-bold">{stats.totalEvents}</p>
              </div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow flex items-center">
              <FaUsers className="text-3xl text-blue-900 mr-4" />
              <div>
                <p className="text-gray-500">Registrations</p>
                <p className="text-2xl font-bold">{stats.totalRegistrations}</p>
              </div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow flex items-center">
              <FaTicketAlt className="text-3xl text-blue-900 mr-4" />
              <div>
                <p className="text-gray-500">Tickets Sold</p>
                <p className="text-2xl font-bold">{stats.totalTicketsSold}</p>
              </div>
            </div>
          </div>

          {/* EVENTS TABLE */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-xl font-bold mb-4">Upcoming Events</h3>
            {loading ? (
              <p>Loading events...</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Event Name</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tickets Sold</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {events.map((event) => {
                      // Calculate tickets sold as sum of all ticket types' sold
                      const ticketsSold = Array.isArray(event.tickets)
                        ? event.tickets.reduce((sum, t) => sum + (t.sold || 0), 0)
                        : event.ticketsSold || 0;
                      return (
                        <tr key={event.id || event._id}>
                          <td className="px-6 py-4 whitespace-nowrap">{event.title}</td>
                          <td className="px-6 py-4 whitespace-nowrap">{event.type}</td>
                          <td className="px-6 py-4 whitespace-nowrap">{event.date}</td>
                          <td className="px-6 py-4 whitespace-nowrap">{event.location}</td>
                          <td className="px-6 py-4 whitespace-nowrap">{ticketsSold}/{event.totalTickets}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          {/* BOOKINGS TABLE */}
          <div className="bg-white p-6 rounded-lg shadow mt-8">
            <h3 className="text-xl font-bold mb-4">All Booked Events</h3>
            {loadingBookings ? (
              <p>Loading bookings...</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Event</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tickets</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Booked At</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {bookings.map((booking) => (
                      <tr key={booking._id}>
                        <td className="px-6 py-4 whitespace-nowrap">{booking.user?.name || booking.user?.email || 'Unknown'}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{booking.event?.title || 'Unknown'}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {booking.tickets.map((t, i) => (
                            <div key={i}>{t.type}: {t.quantity}</div>
                          ))}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">{booking.status}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{new Date(booking.bookedAt).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>
    </>
  );
}