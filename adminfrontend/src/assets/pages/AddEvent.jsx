import React, { useState, useEffect, useCallback } from 'react'
import { saveAs } from 'file-saver';
import axios from 'axios'
import { FaPlus, FaTrash, FaEdit } from 'react-icons/fa'

export default function AddEvent() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [selectedEventId, setSelectedEventId] = useState(null)

  const [form, setForm] = useState({
    title: '',
    type: '',
    date: '',
    location: '',
    organizer: '',
    tickets: [
      { name: '', price: '', quantity: '' }
    ]
  })
  const [errors, setErrors] = useState({});

  const [eventRequests, setEventRequests] = useState([]);
  const [exportMsg, setExportMsg] = useState("");
  const [loadingRequests, setLoadingRequests] = useState(true);

  useEffect(() => {
    fetchEvents()
  }, [])

  const fetchEvents = async () => {
    try {
      const token = localStorage.getItem('adminToken')
      const res = await axios.get('/api/events', {
        headers: { Authorization: `Bearer ${token}` }
      })
      setEvents(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }
  function exportEventsToCSV(events) {
  if (!events.length) return;
  const header = ['Title', 'Type', 'Date', 'Location', 'Organizer', 'Tickets'];
  const rows = events.map(event => [
    event.title,
    event.type,
    event.date ? new Date(event.date).toLocaleDateString() : '',
    event.location,
    event.organizer,
    event.tickets.map(t => `${t.name}: ${t.sold || 0}/${t.quantity}`).join('; ')
  ]);
  const csvContent = [header, ...rows]
    .map(row => row.map(field => '"' + String(field).replace(/"/g, '""') + '"').join(','))
    .join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  saveAs(blob, 'events_export.csv');
}

  const handleEventChange = (e) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }

  const handleTicketChange = (index, field, value) => {
    const updatedTickets = [...form.tickets]
    updatedTickets[index][field] = value
    setForm(prev => ({ ...prev, tickets: updatedTickets }))
  }

  const addTicketType = () => {
    setForm(prev => ({
      ...prev,
      tickets: [...prev.tickets, { name: '', price: '', quantity: '' }]
    }))
  }

  const removeTicketType = (index) => {
    setForm(prev => ({
      ...prev,
      tickets: prev.tickets.filter((_, i) => i !== index)
    }))
  }

  const handleEdit = (event) => {
    setIsEditing(true)
    setSelectedEventId(event._id)
    setForm({
      title: event.title,
      type: event.type,
      date: event.date.split('T')[0], 
      location: event.location,
      organizer: event.organizer || '',
      tickets: event.tickets
    })
    window.scrollTo(0, 0)
  }

  const cancelEdit = () => {
    setIsEditing(false)
    setSelectedEventId(null)
    setForm({
      title: '',
      type: '',
      date: '',
      location: '',
      organizer: '',
      tickets: [{ name: '', price: '', quantity: '' }]
    })
    setErrors({})
  }

  const handleDelete = async (eventId) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      try {
        const token = localStorage.getItem('adminToken')
        await axios.delete(`/api/events/${eventId}`, {
          headers: { Authorization: `Bearer ${token}` }
        })
        setEvents(events.filter(event => event._id !== eventId))
        alert('Event deleted successfully')
      } catch (err) {
        console.error(err)
        alert('Failed to delete event')
      }
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const newErrors = {};
    if (!form.title) newErrors.title = 'Event title is required';
    if (!form.type) newErrors.type = 'Event type is required';
    if (!form.date) newErrors.date = 'Event date is required';
    if (!form.location) newErrors.location = 'Location is required';
    const ticketErrors = form.tickets.map((t, i) => {
      const te = {};
      if (!t.name) te.name = 'Ticket name required';
      if (!t.price || Number(t.price) <= 0) te.price = 'Price must be > 0';
      if (!t.quantity || Number(t.quantity) <= 0) te.quantity = 'Quantity must be > 0';
      return te;
    });
    if (ticketErrors.some(te => Object.keys(te).length)) newErrors.tickets = ticketErrors;
    setErrors(newErrors);
    if (Object.keys(newErrors).length) return;
    try {
      const token = localStorage.getItem('adminToken')
      
      if (isEditing) {
        const originalEvent = events.find(e => e._id === selectedEventId);
        const updatedTickets = form.tickets.map(t => {
          const original = originalEvent?.tickets.find(origT => origT.name === t.name);
          return {
            ...t,
            sold: original?.sold || 0
          };
        });
        const updateData = { ...form, tickets: updatedTickets };
        await axios.put(`/api/events/${selectedEventId}`, updateData, {
          headers: { Authorization: `Bearer ${token}` }
        })
        alert('Event updated successfully')
      } else {
           const totalTickets = form.tickets.reduce((sum, t) => sum + Number(t.quantity || 0), 0);
        const eventData = { ...form, totalTickets };
       try{
        const res = await axios.post('/api/events', eventData, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (res.status === 201 && res.data && res.data._id) {
            alert('Event created successfully');
          } else {
            alert('Failed to create event: ' + (res.data?.message || 'Unknown error'));
          }
        } catch (err) {
          console.error(err);
          alert('Failed to create event: ' + (err.response?.data?.message || err.message));
        }}

      setForm({
        title: '',
        type: '',
        date: '',
        location: '',
        organizer: '',
        tickets: [{ name: '', price: '', quantity: '' }]
      })
      setIsEditing(false)
      setSelectedEventId(null)

      fetchEvents()
    } catch (err) {
      console.error(err)
      alert('Failed to ' + (isEditing ? 'update' : 'create') + ' event')
    }
  }

  const fetchEventRequests = useCallback(async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const res = await axios.get('/api/eventReq/all', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setEventRequests(res.data.requests || []);
    } catch (err) {
      console.error('Failed to fetch event requests', err);
    } finally {
      setLoadingRequests(false);
    }
  }, []);

  const handleDeclineRequest = async (id) => {
    if (!window.confirm('Decline this event request?')) return;
    try {
      const token = localStorage.getItem('adminToken');
      await axios.put(`/api/eventReq/${id}/decline`, {}, {
      });
      alert('Request declined');
      fetchEventRequests();
    } catch (err) {
      alert('Failed to decline request');
      console.error(err);
    }
  };

  useEffect(() => {
    fetchEventRequests();
  }, [fetchEventRequests]);

  const handleApproveRequest = async (id) => {
    if (!window.confirm('Approve this event request?')) return;
    try {
      const token = localStorage.getItem('adminToken');
      await axios.put(`/api/eventReq/${id}/approve`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
            const eventData = { ...form, totalTickets, organizer: form.organizer || 'Admin' };
      const approvedRequest = eventRequests.find(req => req._id === id);
      if (approvedRequest) {
        const eventData = {
          title: approvedRequest.title,
          type: approvedRequest.type,
          date: approvedRequest.date,
          location: approvedRequest.location,
          tickets: approvedRequest.tickets
        };
        await axios.post('/api/events', eventData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchEvents();
      }

      alert('Request approved and event added');
      fetchEventRequests();
    } catch (err) {
      alert('Failed to approve request or add event');
      console.error(err);
    }
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-3xl font-bold mb-6 text-blue-900">Manage Events</h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl shadow-lg p-6 mb-10"
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">{isEditing ? 'Edit Event' : 'Create New Event'}</h2>
          {isEditing && (
            <button
              type="button"
              onClick={cancelEdit}
              className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600"
            >
              Cancel
            </button>
          )}
        </div>

        <div className="grid md:grid-cols-3 gap-4 mb-4">
          <div>
            <input name="title" value={form.title} onChange={handleEventChange}
              placeholder="Event Title" className="input" required />
            {errors.title && <span className="text-red-600 text-sm mt-1 block">{errors.title}</span>}
          </div>

          <div>
            <select name="type" value={form.type} onChange={handleEventChange}
              className="input" required>
            <option value="">Select Event Type</option>
            <option>Business</option>
            <option>Conference</option>
            <option>Exhibition</option>
            <option>Online Event</option>
            <option>Party</option>
            <option>Music</option>
            </select>
            {errors.type && <span className="text-red-600 text-sm mt-1 block">{errors.type}</span>}
          </div>

          <div>
            <input type="date" name="date" value={form.date}
              onChange={handleEventChange} className="input" required />
            {errors.date && <span className="text-red-600 text-sm mt-1 block">{errors.date}</span>}
          </div>

          <div>
            <input name="location" value={form.location}
              onChange={handleEventChange}
              placeholder="Location" className="input" required />
            {errors.location && <span className="text-red-600 text-sm mt-1 block">{errors.location}</span>}
          </div>

          <div>
            <input name="organizer" value={form.organizer}
              onChange={handleEventChange}
              placeholder="Organizer" className="input" required />
            {errors.organizer && <span className="text-red-600 text-sm mt-1 block">{errors.organizer}</span>}
          </div>
        </div>

        <div className="border-t pt-4">
          <h3 className="font-semibold mb-3">Ticket Types</h3>

          {form.tickets.map((ticket, index) => (
            <div
              key={index}
              className="grid md:grid-cols-4 gap-3 mb-3 items-center"
            >
              <input
                placeholder="Ticket Name"
                value={ticket.name}
                onChange={e => handleTicketChange(index, 'name', e.target.value)}
                className="input"
                required
              />
              {errors.tickets && errors.tickets[index] && errors.tickets[index].name && (
                <span className="text-red-600 text-sm">{errors.tickets[index].name}</span>
              )}
              <input
                type="number"
                placeholder="Price"
                value={ticket.price}
                onChange={e => handleTicketChange(index, 'price', e.target.value)}
                className="input"
                required
              />
              {errors.tickets && errors.tickets[index] && errors.tickets[index].price && (
                <span className="text-red-600 text-sm">{errors.tickets[index].price}</span>
              )}
              <input
                type="number"
                placeholder="Quantity"
                value={ticket.quantity}
                onChange={e => handleTicketChange(index, 'quantity', e.target.value)}
                className="input"
                required
              />
              {errors.tickets && errors.tickets[index] && errors.tickets[index].quantity && (
                <span className="text-red-600 text-sm">{errors.tickets[index].quantity}</span>
              )}
              {form.tickets.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeTicketType(index)}
                  className="text-red-500 hover:text-red-700"
                >
                  <FaTrash />
                </button>
              )}
            </div>
          ))}

          <button
            type="button"
            onClick={addTicketType}
            className="flex items-center gap-2 text-blue-600 mt-2"
          >
            <FaPlus /> Add Ticket Type
          </button>
        </div>

        <button
          type="submit"
          className="mt-6 bg-blue-900 text-white px-6 py-2 rounded-lg hover:bg-blue-800"
        >
          Create Event
        </button>
      </form>

      {/* ================= EVENT LIST ================= */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold mb-4">All Events</h2>
          <button
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
            onClick={() => {
              exportEventsToCSV(events);
              setExportMsg("Data exported successfully");
              setTimeout(() => setExportMsg(""), 3000);
            }}
          >
            Export Events
          </button>
        </div>
        {exportMsg && (
          <div className="mb-4 p-2 rounded bg-green-100 text-green-700 text-center font-semibold shadow">
            {exportMsg}
          </div>
        )}
        <h2 className="text-xl font-semibold mb-4">All Events</h2>

        {loading ? (
          <p>Loading...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-3 text-left">Title</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Location</th>
                  <th className="p-3">Organizer</th>
                  <th className="p-3">Tickets</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {events.map(event => (
                  <tr key={event._id} className="border-t">
                    <td className="p-3 font-medium">{event.title}</td>
                    <td className="p-3">{event.type}</td>
                    <td className="p-3">
                      {new Date(event.date).toLocaleDateString()}
                    </td>
                    <td className="p-3">{event.location}</td>
                    <td className="p-3">{event.organizer}</td>
                    <td className="p-3">
                      {event.tickets.map((t, i) => {
                        const sold = Number(t.sold) || 0;
                        const quantity = Number(t.quantity) || 0;
                        const remaining = quantity - sold;
                        return (
                          <div key={i}>
                            {t.name}: {sold}/{remaining}
                          </div>
                        );
                      })}
                    </td>
                    <td className="p-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleEdit(event)}
                        className="flex items-center gap-1 bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-sm"
                      >
                        <FaEdit /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(event._id)}
                        className="flex items-center gap-1 bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm"
                      >
                        <FaTrash /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6 mt-10">
        <h2 className="text-xl font-semibold mb-4">Event Requests</h2>
        {loadingRequests ? (
          <p>Loading requests...</p>
        ) : eventRequests.length === 0 ? (
          <p>No event requests found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-3 text-left">Title</th>
                  <th className="p-3">User</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Location</th>
                  <th className="p-3">Tickets</th>
                  <th className="p-3">Status (Payment / Approval)</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {eventRequests.map(req => (
                  <tr key={req._id} className="border-t">
                    <td className="p-3 font-medium">{req.title}</td>
                    <td className="p-3">{req.user?.name || req.user?.email || (typeof req.user === 'string' ? req.user : 'N/A')}</td>
                    <td className="p-3">{req.type}</td>
                    <td className="p-3">{req.date ? new Date(req.date).toLocaleDateString() : ''}</td>
                    <td className="p-3">{req.location}</td>
                    <td className="p-3">
                      {req.tickets.map((t, i) => (
                        <div key={i}>{t.name}: {t.quantity} x Rs.{t.price}</div>
                      ))}
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded text-white mr-1 ${req.paymentStatus === 'PAID' ? 'bg-green-600' : req.paymentStatus === 'FAILED' ? 'bg-red-600' : 'bg-yellow-500'}`}>{req.paymentStatus}</span>
                      /
                      <span className={`px-2 py-1 rounded text-white ml-1 ${req.adminStatus === 'APPROVED' ? 'bg-green-600' : req.adminStatus === 'REJECTED' ? 'bg-red-600' : 'bg-yellow-500'}`}>{req.adminStatus}</span>
                    </td>
                    <td className="p-3">
                      {req.paymentStatus === 'PAID' && req.adminStatus === 'PENDING' && (
                        <>
                          <button
                            className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700 mr-2"
                            onClick={() => handleApproveRequest(req._id)}
                          >
                            Approve
                          </button>
                          <button
                            className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                            onClick={() => handleDeclineRequest(req._id)}
                          >
                            Decline
                          </button>
                        </>
                      )}
                      {req.paymentStatus !== 'PAID' && req.adminStatus === 'PENDING' && (
                        <span className="text-gray-500">Waiting for payment</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
