import React from "react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

export default function ServicesPage() {
  const services = [
    {
      title: "Browse Events",
      description:
        "Discover available events by type, date, and location effortlessly.",
      image: "/Workshop.jpeg",
    },
    {
      title: "Register & Manage Tickets",
      description:
        "Choose your ticket type, register, and view all your purchased tickets.",
      image: "/register.png",
    },
    {
      title: "Digital Tickets",
      description:
        "Get digital tickets with QR codes or PDFs for easy entry and management.",
      image: "/digitialtic.png",
    },
    {
      title: "Event Creation & Management",
      description:
        "Admins can create events, define ticket types & prices, and track registrations.",
      image: "/eventreq.png",
    },
    {
      title: "Analytics & Reporting",
      description:
        "Track registrations, generate reports, and export ticket data for insights.",
      image: "/analytics.jpg",
    },
  ];

  return (
    <>
      <Header />

      {/* HERO / PAGE BANNER */}
      <section className="relative h-112.5">
        <img
          src="/event1.jpeg"
          alt="Services Banner"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-blue-900/60 flex flex-col justify-center items-center text-center px-6">
          <h1 className="text-5xl md:text-6xl font-bold text-amber-400 mb-4">
            Our Core Features
          </h1>
          <p className="text-white text-xl md:text-2xl">
            Everything You Need to Manage and Attend Events Seamlessly
          </p>
        </div>
      </section>

      {/* SERVICES SECTIONS */}
      <section className="bg-white py-24">
        <div className="max-w-7xl mx-auto px-6 space-y-24">
          {services.map((service, index) => (
            <div
              key={service.title}
              className={`flex flex-col md:flex-row items-center gap-8 ${
                index % 2 !== 0 ? "md:flex-row-reverse" : ""
              }`}
            >
              {/* Image */}
              <div className="md:w-1/2">
                <img
                  src={service.image}
                  alt={service.title}
                  className="rounded-2xl shadow-lg w-full h-96 object-cover"
                />
              </div>

              {/* Text */}
              <div className="md:w-1/2 space-y-6">
                <h2 className="text-4xl font-bold text-blue-900">
                  {service.title}
                </h2>
                <p className="text-gray-700 text-lg">{service.description}</p>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-2 mt-6">
                  {/* Example Cards */}
                  <div className="bg-blue-900/5 rounded-2xl shadow-md hover:shadow-xl transition p-6 text-center">
                    <h3 className="text-xl font-semibold text-blue-900 mb-2">
                      Feature Highlights
                    </h3>
                    <p className="text-gray-700">
                      Key aspects of this feature for seamless usage.
                    </p>
                  </div>
                  <div className="bg-blue-900/5 rounded-2xl shadow-md hover:shadow-xl transition p-6 text-center">
                    <h3 className="text-xl font-semibold text-blue-900 mb-2">
                      Benefits
                    </h3>
                    <p className="text-gray-700">
                      Why this feature helps users or admins save time and effort.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="py-20 bg-blue-900 text-white text-center">
        <h2 className="text-4xl font-bold mb-4 text-amber-400">
          Ready to Explore Our Platform?
        </h2>
        <p className="text-lg mb-6">
          Join thousands of users and organizers managing events effortlessly.
        </p>
        <a
          href="#contact"
          className="bg-amber-400 text-blue-900 px-6 py-3 rounded-lg font-semibold hover:bg-yellow-400 transition"
        >
          Get In Touch
        </a>
      </section>

      <Footer />
    </>
  );
}
