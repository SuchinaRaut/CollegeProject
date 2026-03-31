import Footer from "../../components/Footer";
import Header from "../../components/Header";
import Services from "../../components/services";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaCalendarAlt, FaUsers, FaTicketAlt } from "react-icons/fa";

export default function Hero() {
  const [featuredEvents, setFeaturedEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stats, setStats] = useState({
    totalEvents: 0,
    totalRegistrations: 0,
    totalTicketsSold: 0
  });
  const token = localStorage.getItem("authToken");

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch events for featured section
        const eventsRes = await fetch("/api/events", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!eventsRes.ok) throw new Error("Failed to fetch events");
        const eventsData = await eventsRes.json();
        const eventList = Array.isArray(eventsData) ? eventsData : eventsData.events || [];
        setFeaturedEvents(eventList.slice(0, 3));

        // Fetch stats from admin dashboard endpoint
        const statsRes = await fetch("/api/registration/dashboard", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setStats(statsData.stats);
        } else {
          // Fallback: calculate stats from events if dashboard endpoint fails
          setStats({
            totalEvents: eventList.length,
            totalRegistrations: eventList.reduce((sum, e) => sum + (e.registrations || 0), 0),
            totalTicketsSold: eventList.reduce((sum, e) => {
              return sum + (e.tickets?.reduce((tSum, t) => tSum + (t.sold || 0), 0) || 0);
            }, 0)
          });
        }
      } catch (err) {
        console.error("Error:", err);
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token]);

  return (
    <>
      <Header />
      <section className="relative h-125" id="home">
        <img
          src="/Conference.jpeg"
          alt="Event Banner"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-blue-900/50 flex flex-col justify-center items-center text-center px-6">
          <h1 className="text-5xl md:text-6xl font-bold text-amber-400 mb-4">
            Discover & Attend Events Effortlessly
          </h1>
          <p className="text-white text-xl md:text-2xl mb-6 max-w-2xl">
            Browse available events, register for tickets, and manage everything digitally—all in one place.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <a
              href="#services"
              className="bg-amber-400 text-blue-900 px-6 py-3 rounded-lg font-semibold hover:bg-yellow-400 transition"
            >
              Explore Features
            </a>
            <a
              href="#events"
              className="border-2 border-amber-400 text-white px-6 py-3 rounded-lg font-semibold hover:bg-amber-400 hover:text-blue-900 transition"
            >
              Browse Events
            </a>
          </div>
        </div>
      </section>

      <Services />
      <section className="py-12 bg-gray-50" id="events">
        <h2 className="text-3xl font-bold text-center mb-8">Featured Events</h2>
        {loading ? (
          <div className="text-center text-lg">Loading events...</div>
        ) : error ? (
          <div className="text-center text-lg text-red-500">{error}</div>
        ) : featuredEvents.length === 0 ? (
          <div className="text-center text-lg text-gray-500">No featured events found.</div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto px-4">
              {featuredEvents.map(event => (
                <div key={event._id || event.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition flex flex-col">
                 <div className="relative w-full h-48 bg-gray-200">
                    <img src={event.image || "/images/default-event.jpg"} alt={event.title} className="w-full h-48 object-cover" />
                    <div className="absolute top-2 left-2 bg-orange-500 text-white px-3 py-1 rounded font-bold text-sm">
                      {event.date ? new Date(event.date).getDate() : "-"}
                      <br />
                      {event.date ? new Date(event.date).toLocaleString('default', { month: 'short' }).toUpperCase() : "-"}
                    </div>
                    <div className="absolute top-2 right-2 bg-red-600 text-white px-3 py-1 rounded font-bold text-sm">
                      ₹{event.price || 2000}
                    </div>
                  </div>
                  <div className="p-4 flex flex-col flex-1">
                    <h3 className="font-bold text-lg mb-2">{event.title}</h3>
                    {event.price && (
                      <div className="text-red-600 font-semibold mb-2">Price Starts from: ₹{event.price}</div>
                    )}
                    <div className="text-gray-600 text-sm mb-1">
                      <span className="font-medium">Organized By:</span> {event.organizer || "Unknown"}
                    </div>
                    <div className="text-gray-600 text-sm mb-1">
                      <span className="font-medium">Location:</span> {event.location || "TBA"}
                    </div>
                    <div className="text-gray-600 text-sm mb-4">
                      <span className="font-medium">{event.date ? new Date(event.date).toLocaleDateString() : ""} {event.time || ""}</span>
                    </div>
                    <Link
                      to={`/events/${event._id || event.id}`}
                      className="mt-auto bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition font-medium text-center"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
            <div className="text-center mt-8">
              <Link
                to="/events"
                className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition font-semibold inline-block"
              >
                View All Events
              </Link>
            </div>
          </>
        )}
      </section>

      {/* STATS SECTION */}
      <section className="py-12 bg-linear-to-r from-blue-900 to-blue-700">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white/10 backdrop-blur-sm p-8 rounded-xl shadow-lg hover:shadow-2xl transition transform hover:-translate-y-1 flex items-center border border-white/20">
              <div className="bg-amber-400 p-4 rounded-full mr-6">
                <FaCalendarAlt className="text-4xl text-blue-900" />
              </div>
              <div>
                <p className="text-amber-400 font-semibold text-sm uppercase tracking-wide">Total Events</p>
                <p className="text-5xl font-bold text-white mt-1">{stats.totalEvents}</p>
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm p-8 rounded-xl shadow-lg hover:shadow-2xl transition transform hover:-translate-y-1 flex items-center border border-white/20">
              <div className="bg-amber-400 p-4 rounded-full mr-6">
                <FaUsers className="text-4xl text-blue-900" />
              </div>
              <div>
                <p className="text-amber-400 font-semibold text-sm uppercase tracking-wide">Registrations</p>
                <p className="text-5xl font-bold text-white mt-1">{stats.totalRegistrations}</p>
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm p-8 rounded-xl shadow-lg hover:shadow-2xl transition transform hover:-translate-y-1 flex items-center border border-white/20">
              <div className="bg-amber-400 p-4 rounded-full mr-6">
                <FaTicketAlt className="text-4xl text-blue-900" />
              </div>
              <div>
                <p className="text-amber-400 font-semibold text-sm uppercase tracking-wide">Tickets Sold</p>
                <p className="text-5xl font-bold text-white mt-1">{stats.totalTicketsSold}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}