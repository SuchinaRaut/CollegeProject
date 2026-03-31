import React from "react";

export default function Services() {
  const services = [
    {
      title: "Browse Events",
      desc: "Discover available events by type, date, and location effortlessly.",
    },
    {
      title: "Register & Manage Tickets",
      desc: "Choose your ticket type, register, and view all your purchased tickets.",
    },
    {
      title: "Digital Tickets",
      desc: "Get digital tickets with QR codes or PDFs for easy entry and management.",
    },
    {
      title: "Event Creation & Management",
      desc: "Admins can create events, define ticket types & prices, and track registrations.",
    },
    {
      title: "Analytics & Reporting",
      desc: "Track registrations, generate reports, and export ticket data for insights.",
    },
  ];

  return (
    <section className="py-20 bg-gray-50" id="services">
      <div className="max-w-7xl mx-auto px-6">
        <h2 className="text-4xl font-bold text-blue-900 text-center mb-12">
          Core Features
        </h2>
        <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          {services.map((s) => (
            <div
              key={s.title}
              className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-2xl transition text-center flex flex-col items-center"
            >
              <div className="text-5xl mb-4">
                {/* Add icons if you like: */}
                {s.title === "Browse Events" && "📅"}
                {s.title === "Register & Manage Tickets" && "🎫"}
                {s.title === "Digital Tickets" && "💳"}
                {s.title === "Event Creation & Management" && "⚙️"}
                {s.title === "Analytics & Reporting" && "📊"}
              </div>
              <h3 className="text-xl font-semibold text-blue-900 mb-2">{s.title}</h3>
              <p className="text-gray-700">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
