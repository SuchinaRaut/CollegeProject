// src/pages/Register.jsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

export default function Register() {
  const { eventId } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [ticketType, setTicketType] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [totalPrice, setTotalPrice] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const token = localStorage.getItem("authToken");

  useEffect(() => {
    if (!token) {
      setError("No token found. Please log in.");
      setLoading(false);
      return;
    }

    const fetchEvent = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/events/${eventId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();

        if (!res.ok) {
          setError(data.message || "Failed to load event");
        } else {
          setEvent(data);
          setError("");
          // Default ticket type = first available ticket
          if (data.tickets && data.tickets.length > 0) {
            setTicketType(data.tickets[0].name);
            setTotalPrice(data.tickets[0].price);
          }
        }
      } catch (err) {
        console.error(err);
        setError("Something went wrong while fetching the event");
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [eventId, token]);

  // Update total price when ticket type or quantity changes
  useEffect(() => {
    if (event && ticketType) {
      const selectedTicket = event.tickets.find(t => t.name === ticketType);
      if (selectedTicket) {
        setTotalPrice(selectedTicket.price * quantity);
      }
    }
  }, [ticketType, quantity, event]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");
    // field validation
    const newErrors = {};
    if (!ticketType) newErrors.ticketType = 'Select a ticket type';
    const selectedTicket = event.tickets.find(t => t.name === ticketType);
    if (!selectedTicket) newErrors.ticketType = 'Invalid ticket type selected';
    const available = selectedTicket ? selectedTicket.quantity - selectedTicket.sold : 0;
    if (!quantity || quantity < 1) newErrors.quantity = 'Quantity must be at least 1';
    else if (quantity > available) newErrors.quantity = `Only ${available} tickets available`;
    setFieldErrors(newErrors);
    if (Object.keys(newErrors).length) {
      setSubmitting(false);
      return;
    }

    try {
      const selectedTicket = event.tickets.find(t => t.name === ticketType);
      if (!selectedTicket) {
        setError("Invalid ticket type selected");
        setSubmitting(false);
        return;
      }

      // Check if requested quantity is available
      const available = selectedTicket.quantity - selectedTicket.sold;
      if (quantity > available) {
        setError(`Only ${available} tickets are available for ${ticketType}`);
        setSubmitting(false);
        return;
      }

      const res = await fetch("/api/registration", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          eventId,
          ticketType,
          quantity,
          totalPrice,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Failed to register");
      } else {
        setSuccess("Registration successful! Check your tickets in your dashboard.");
        setTimeout(() => navigate("/my-tickets"), 2000);
      }
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Try again later.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-600">
        Loading event details...
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-red-600 px-4 text-center">
        <p className="text-xl">{error}</p>
        {error.includes("token") && (
          <button
            onClick={() => navigate("/register")}
            className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            Go to Login
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 md:px-8">
      <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden">
        {/* Event Banner */}
        {event.image ? (
          <img
            src={event.image}
            alt={event.title}
            className="w-full h-64 object-cover"
          />
        ) : (
          <div className="w-full h-64 bg-gray-200 flex items-center justify-center text-gray-500">
            No Image
          </div>
        )}

        <div className="p-8 flex flex-col gap-4">
          <h1 className="text-3xl font-bold text-gray-800">{event.title}</h1>
          <p className="text-gray-600">
            <span className="font-medium">Type:</span> {event.type || "N/A"}
          </p>
          <p className="text-gray-600">
            <span className="font-medium">Date:</span>{" "}
            {event.date ? new Date(event.date).toLocaleString() : "TBD"}
          </p>
          <p className="text-gray-600 mb-4">
            <span className="font-medium">Location:</span> {event.location || "TBD"}
          </p>
          {event.description && <p className="text-gray-500 mb-4">{event.description}</p>}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Ticket Type */}
            <div>
              <label className="font-medium mb-1 block">Ticket Type:</label>
                <select
                  value={ticketType}
                  onChange={(e) => {
                    setTicketType(e.target.value);
                    setFieldErrors(prev => ({ ...prev, ticketType: undefined }));
                  }}
                  className="w-full border px-4 py-2 rounded-lg focus:ring-blue-500 focus:border-blue-500 outline-none"
                  required
                >
                {event.tickets.map(t => (
                  <option key={t.name} value={t.name}>
                    {t.name} (${t.price}) - {t.quantity - t.sold} available
                  </option>
                ))}
              </select>
              {fieldErrors.ticketType && <span className="text-red-600 text-sm mt-1 block">{fieldErrors.ticketType}</span>}
            </div>

            {/* Quantity */}
            <div>
              <label className="font-medium mb-1 block">Quantity:</label>
                <input
                  type="number"
                  min={1}
                  max={event.tickets.find(t => t.name === ticketType)?.quantity - event.tickets.find(t => t.name === ticketType)?.sold}
                  value={quantity}
                  onChange={(e) => {
                    const val = Math.min(Math.max(parseInt(e.target.value) || 1,
                      1), event.tickets.find(t => t.name === ticketType)?.quantity - event.tickets.find(t => t.name === ticketType)?.sold);
                    setQuantity(val);
                    setFieldErrors(prev => ({ ...prev, quantity: undefined }));
                  }}
                  className="w-full border px-4 py-2 rounded-lg focus:ring-blue-500 focus:border-blue-500 outline-none"
                  required
                />
                {fieldErrors.quantity && <span className="text-red-600 text-sm mt-1 block">{fieldErrors.quantity}</span>}
            </div>

            <p className="text-gray-700 font-medium">
              Total Price: ${totalPrice}
            </p>

            {error && <p className="text-red-600 text-sm">{error}</p>}
            {success && <p className="text-green-600 text-sm">{success}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition font-semibold"
            >
              {submitting ? "Registering..." : "Register Now"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
