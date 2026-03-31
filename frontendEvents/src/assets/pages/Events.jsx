// Events.jsx
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Header from "../../components/Header";
import Footer from "../../components/Footer";


export default function Events() {
  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState("");
  const [location, setLocation] = useState("");
  const token = localStorage.getItem("authToken");

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    let filtered = events;
    if (search) {
      filtered = filtered.filter(e =>
        e.title?.toLowerCase().includes(search.toLowerCase())
      );
    }
    if (category) {
      filtered = filtered.filter(e =>
        e.type?.toLowerCase() === category.toLowerCase()
      );
    }
    if (date) {
      filtered = filtered.filter(e =>
        e.date && new Date(e.date).toISOString().slice(0, 10) === date
      );
    }
    if (location) {
      filtered = filtered.filter(e =>
        e.location?.toLowerCase().includes(location.toLowerCase())
      );
    }
    setFilteredEvents(filtered);
  }, [search, category, date, location, events]);

  const fetchEvents = async () => {
    try {
      const res = await fetch("/api/events", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to fetch events");
      const eventList = Array.isArray(data) ? data : data.events || [];
      setEvents(eventList);
      setFilteredEvents(eventList);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="text-center py-20">Loading events...</div>;
  if (error) return <div className="text-center py-20 text-red-600">{error}</div>;

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gray-50 py-12 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold text-gray-800 mb-8 text-center">Upcoming Events</h1>

          {/* Recommended Events */}
          {recommended.length > 0 && (
            <div className="mb-12">
              <h2 className="text-2xl font-bold text-blue-900 mb-4 text-center">Recommended For You</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {recommended.map(event => (
                  <div key={event._id || event.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition flex flex-col">
                    <div className="w-full h-48 bg-gray-200 flex items-center justify-center text-gray-500">
                      {event.image ? <img src={event.image} alt={event.title} className="w-full h-48 object-cover" /> : "No Image"}
                    </div>
                    <div className="p-6 flex flex-col flex-1">
                      <h2 className="text-2xl font-semibold text-gray-800 mb-2">{event.title}</h2>
                      <p className="text-gray-600 mb-1"><span className="font-medium">Type:</span> {event.type || "N/A"}</p>
                      <p className="text-gray-600 mb-1"><span className="font-medium">Date:</span> {event.date ? new Date(event.date).toLocaleString() : "TBD"}</p>
                      <p className="text-gray-600 mb-2"><span className="font-medium">Location:</span> {event.location || "TBD"}</p>
                      <Link
                        to={`/events/${event._id || event.id}`}
                        className="mt-auto bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition font-medium text-center"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Search & Filter Bar */}
          <div className="flex flex-wrap gap-4 mb-8 justify-center">
            <input
              type="text"
              placeholder="Search by name..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="border px-4 py-2 rounded-lg min-w-45"
            />
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="border px-4 py-2 rounded-lg min-w-45"
            >
              <option value="">All Categories</option>
              <option value="Business">Business</option>
              <option value="Conference">Conference</option>
              <option value="Exhibition">Exhibition</option>
              <option value="Online Event">Online Event</option>
              <option value="Party">Party</option>
              <option value="Music">Music</option>
            </select>
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              className="border px-4 py-2 rounded-lg min-w-45"
            />
            <input
              type="text"
              placeholder="Search by location..."
              value={location}
              onChange={e => setLocation(e.target.value)}
              className="border px-4 py-2 rounded-lg min-w-45"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredEvents.length > 0 ? (
              filteredEvents.map((event) => (
                <div key={event._id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition flex flex-col">
                  <div className="w-full h-48 bg-gray-200 flex items-center justify-center text-gray-500">
                    {event.image ? <img src={event.image} alt={event.title} className="w-full h-48 object-cover" /> : "No Image"}
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <h2 className="text-2xl font-semibold text-gray-800 mb-2">{event.title}</h2>
                    <p className="text-gray-600 mb-1"><span className="font-medium">Type:</span> {event.type || "N/A"}</p>
                    <p className="text-gray-600 mb-1"><span className="font-medium">Date:</span> {event.date ? new Date(event.date).toLocaleString() : "TBD"}</p>
                    <p className="text-gray-600 mb-2"><span className="font-medium">Location:</span> {event.location || "TBD"}</p>
                    <Link
                      to={`/events/${event._id}`}
                      className="bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition font-medium text-center mb-2"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <p className="col-span-full text-center text-gray-500">No events found.</p>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
