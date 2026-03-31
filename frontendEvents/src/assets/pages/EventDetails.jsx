// EventDetails.jsx
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { v4 as uuidv4 } from 'uuid';
import CryptoJs from 'crypto-js';
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import MyEventBookingStatus from "../../components/MyEventBookingStatus";

export default function EventDetails() {
  const { eventId } = useParams();
  const [event, setEvent] = useState(null);
  const [ticketType, setTicketType] = useState("");
  const [quantity, setQuantity] = useState(0);
  const [totalPrice, setTotalPrice] = useState(0);
  const [error, setError] = useState("");
  const token = localStorage.getItem("authToken");

  // eSewa payment form state
  const [payment, setPayment] = useState({
    amount: 0,
    tax_amount: 0,
    total_amount: 0,
    transaction_uuid: uuidv4(),
    product_code: "EPAYTEST",
    success_url: "http://localhost:5173/paymentSuccess",
    failure_url: "http://localhost:5173/paymentFailed",
    signed_field_names: "total_amount,transaction_uuid,product_code",
    signature: "",
    secret: "8gBm/:&EnhH.1/q",
  });

  useEffect(() => {
    fetchEvent();
  }, [eventId]);

  useEffect(() => {
    if (event && ticketType) {
      const t = event.tickets.find((t) => t.name === ticketType);
      if (t) setTotalPrice(t.price * quantity);
    }
  }, [ticketType, quantity, event]);

  // update payment totals and signature when totalPrice changes
  const generateSignature = (total_amount, transaction_uuid, product_code, secret) => {
    const hashString = `total_amount=${total_amount},transaction_uuid=${transaction_uuid},product_code=${product_code}`;
    const hash = CryptoJs.HmacSHA256(hashString, secret);
    return CryptoJs.enc.Base64.stringify(hash);
  };

  useEffect(() => {
    const ta = Number(totalPrice) || 0;
    const updated = {
      ...payment,
      amount: ta,
      total_amount: ta,
    };
    const sig = generateSignature(updated.total_amount, updated.transaction_uuid, updated.product_code, updated.secret);
    updated.signature = sig;
    setPayment(updated);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalPrice]);

  const fetchEvent = async () => {
    try {
      const res = await fetch(`/api/events/${eventId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load event");
      setEvent(data);
      setTicketType(data.tickets[0]?.name || "");
    } catch (err) {
      setError(err.message || "Something went wrong");
    }
  };

  if (!event) return <p className="text-center mt-10">{error || "Loading..."}</p>;

  // Find selected ticket info
  const selectedTicket = event.tickets.find((t) => t.name === ticketType);
  const availableQty = selectedTicket ? (selectedTicket.quantity - (selectedTicket.sold || 0)) : 0;

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gray-50 py-8 px-2 md:px-8">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Left: Event Banner and Main Info */}
          <div className="md:col-span-2">
            <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
              <img src={event.image || "/Conference.jpeg"} alt={event.title} className="w-full h-72 object-cover rounded-lg mb-4" />
              <h1 className="text-3xl font-bold mb-2">{event.title}</h1>
              <div className="flex flex-wrap gap-4 mb-4">
                <div className="flex items-center gap-2 text-gray-700">
                  <span className="font-semibold">Event Date:</span> {event.date ? new Date(event.date).toLocaleDateString() : "TBD"}
                </div>
                <div className="flex items-center gap-2 text-gray-700">
                  <span className="font-semibold">Event Time:</span> {event.date ? new Date(event.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "TBD"}
                </div>
                <div className="flex items-center gap-2 text-gray-700">
                  <span className="font-semibold">Event Location:</span> {event.location || "TBD"}
                </div>
              </div>
              <div className="mb-4">
                <span className="font-semibold">Type:</span> {event.type || "N/A"}
              </div>
              <div className="mb-4">
                <span className="font-semibold">Description:</span> {event.description || "No description"}
              </div>
            </div>

            {/* Register Now Section */}
            <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
              {/* Show user's booking status for this event */}
              <MyEventBookingStatus eventId={event._id || eventId} />
              <h2 className="text-2xl font-bold mb-4">Register Now</h2>
              <div className="mb-2 text-gray-600">{event.date ? new Date(event.date).toLocaleString() : "TBD"}</div>
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm border mb-4">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="p-2 text-left">Ticket type:</th>
                      <th className="p-2">Ticket Qty:</th>
                      <th className="p-2">Per Ticket Price:</th>
                    </tr>
                  </thead>
                  <tbody>
                    {event.tickets.map((t) => (
                      <tr key={t.name}>
                        <td className="p-2 font-medium align-top">
                          <div>{t.name}</div>
                          <div className="text-xs text-gray-500">{t.description || "Step out and enjoy this event"}</div>
                        </td>
                        <td className="p-2 align-top">
                          {ticketType === t.name ? (
                            <div className="flex items-center gap-2">
                              <button
                                className="px-2 py-1 border rounded"
                                onClick={() => setQuantity(q => Math.max(0, q - 1))}
                                disabled={quantity <= 0}
                              >-</button>
                              <span className="font-bold text-lg">{quantity}</span>
                              <button
                                className="px-2 py-1 border rounded"
                                onClick={() => setQuantity(q => Math.min(q + 1, t.quantity - (t.sold || 0)))}
                                disabled={quantity >= (t.quantity - (t.sold || 0))}
                              >+</button>
                              <div className="text-xs text-gray-500 ml-2">{t.quantity - (t.sold || 0)} Left</div>
                            </div>
                          ) : (
                            <button
                              className="px-3 py-1 border rounded bg-gray-100 hover:bg-gray-200"
                              onClick={() => { setTicketType(t.name); setQuantity(0); }}
                            >Select</button>
                          )}
                        </td>
                        <td className="p-2 align-top font-semibold text-lg">Rs.{t.price?.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {/* Quantity/Total/Register summary */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-t pt-4">
                <div className="text-lg font-medium">Quantity: <span className="font-bold">{quantity}</span></div>
                <div className="text-lg font-medium">Total: <span className="font-bold">Rs. {totalPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span></div>
                <div className="flex gap-4 flex-col md:flex-row">
                  {/* Paid registration (eSewa) */}
                  <form
                    action="https://rc-epay.esewa.com.np/api/epay/main/v2/form"
                    method="POST"
                    target="_blank"
                    className="flex"
                    onSubmit={() => {
                      localStorage.setItem("lastEventId", eventId);
                      localStorage.setItem("lastTicketType", ticketType);
                      localStorage.setItem("lastQuantity", quantity);
                    }}
                  >
                    <button
                      type="submit"
                      className="bg-red-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-red-700 flex items-center gap-2"
                      disabled={quantity === 0 || !ticketType}
                    >
                      <span>Register (Pay Online)</span>
                    </button>
                    {/* eSewa hidden fields */}
                    <input type="hidden" name="amount" value={payment.amount} />
                    <input type="hidden" name="tax_amount" value={payment.tax_amount} />
                    <input type="hidden" name="total_amount" value={payment.total_amount} />
                    <input type="hidden" name="transaction_uuid" value={payment.transaction_uuid} />
                    <input type="hidden" name="product_code" value={payment.product_code} />
                    <input type="hidden" name="product_service_charge" value="0" />
                    <input type="hidden" name="product_delivery_charge" value="0" />
                    <input type="hidden" name="success_url" value={payment.success_url} />
                    <input type="hidden" name="failure_url" value={payment.failure_url} />
                    <input type="hidden" name="signed_field_names" value={payment.signed_field_names} />
                    <input type="hidden" name="signature" value={payment.signature} />
                  </form>
                  {/* Book event (pay on site) */}
                  <button
                    className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 flex items-center gap-2"
                    disabled={quantity === 0 || !ticketType}
                    onClick={async () => {
                      if (!token) return alert('Please login to book.');
                      try {
                        const res = await fetch('/api/booking/book', {
                          method: 'POST',
                          headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${token}`,
                          },
                          body: JSON.stringify({
                            eventId,
                            tickets: [{ type: ticketType, quantity, price: selectedTicket?.price || 0 }],
                          }),
                        });
                        const data = await res.json();
                        if (!res.ok) throw new Error(data.message || 'Booking failed');
                        alert('Event booked successfully!');
                      } catch (err) {
                        alert(err.message || 'Booking failed');
                      }
                    }}
                  >
                    Book Event (Pay On Site)
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Event Details Sidebar */}
          <div className="md:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
              <h3 className="text-xl font-bold mb-4">Event Location:</h3>
              {/* Map or location info */}
              <div className="mb-4">
                <iframe
                  title="Event Location Map"
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(event.location || "")}&output=embed`}
                  width="100%"
                  height="180"
                  style={{ border: 0 }}
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                ></iframe>
              </div>
              <div className="mb-2 text-lg font-semibold">
                Total Seats: {selectedTicket ? selectedTicket.quantity : 0} (<span className="font-bold">{selectedTicket ? (selectedTicket.quantity - (selectedTicket.sold || 0)) : 0} Left</span>)
              </div>
              <div className="mb-2">
                <span className="font-semibold">By:</span> {event.organizer || "N/A"}
              </div>
              <div className="mb-2">
                <span className="font-semibold">Event Schedule Details:</span><br />
                {event.date ? `${new Date(event.date).toLocaleDateString()} ${new Date(event.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : "TBD"}
              </div>
            </div>
            {/* Social/share section placeholder */}
            <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
              <h3 className="text-lg font-bold mb-2">Share This Event:</h3>
              <div className="flex gap-4">
                <a href={`https://www.facebook.com/sharer/sharer.php?u=${window.location.href}`} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Facebook</a>
                <a href={`https://twitter.com/intent/tweet?url=${window.location.href}`} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">Twitter</a>
                <a href={`https://www.linkedin.com/shareArticle?mini=true&url=${window.location.href}`} target="_blank" rel="noopener noreferrer" className="text-blue-700 hover:underline">LinkedIn</a>
                <a href={`https://wa.me/?text=${window.location.href}`} target="_blank" rel="noopener noreferrer" className="text-green-600 hover:underline">WhatsApp</a>
                <a href={`mailto:?subject=Check out this event&body=${window.location.href}`} target="_blank" rel="noopener noreferrer" className="text-red-600 hover:underline">Email</a>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
