import React from "react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import {
  FaUserTie,
  FaBullhorn,
  FaCalendarAlt,
  FaHeadset
} from "react-icons/fa";

export default function AboutUs() {
  return (
    <>
      <Header />
      <section className="relative" id="about">
        <img
          src="/event-banner.jpeg" // Replace with a generic event banner
          className="w-full h-150 object-cover"
        />
        <div className="absolute inset-0 bg-blue-900/50 flex flex-col justify-center items-center text-center px-6">
          <h1 className="text-5xl md:text-6xl font-bold text-amber-400 mb-4">
            About Us
          </h1>
          <p className="text-white text-xl md:text-2xl max-w-2xl">
            Empowering Event Enthusiasts & Organizers with Seamless Event Management and Ticketing Solutions
          </p>
        </div>
      </section>

      {/* ABOUT CONTENT */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center gap-12">
          <div className="md:w-1/2">
            <img
              src="/event5.jpg"
              alt="Our Team"
              className="rounded-2xl shadow-lg w-full h-auto object-cover"
            />
          </div>
          <div className="md:w-1/2 space-y-6">
            <h2 className="text-4xl font-bold text-blue-900">Who We Are</h2>
            <p className="text-gray-700 text-lg">
              Our platform allows users to browse, register, and manage event tickets easily, while providing organizers with powerful tools to create events, define ticket types, and track registrations in real-time.
            </p>
            <p className="text-gray-700 text-lg">
              We focus on simplicity, efficiency, and reliability to make every event experience seamless for both attendees and organizers.
            </p>
            <button className="mt-4 bg-amber-400 text-blue-900 px-6 py-3 rounded-lg font-semibold hover:bg-yellow-400 transition">
              Learn More About Us
            </button>
          </div>
        </div>
      </section>

      {/* MISSION & VISION */}
      <section className="py-20 bg-blue-900/50 text-white">
        <div className="max-w-6xl mx-auto px-6 grid gap-12 md:grid-cols-2">
          <div className="space-y-4">
            <h3 className="text-3xl font-bold text-amber-400">Our Mission</h3>
            <p className="text-gray-200 text-lg">
              To deliver a seamless digital event management platform that empowers users to discover, register, and manage events with ease and confidence.
            </p>
          </div>
          <div className="space-y-4">
            <h3 className="text-3xl font-bold text-amber-400">Our Vision</h3>
            <p className="text-gray-200 text-lg">
              To be the leading event management solution, recognized for innovation, reliability, and a user-friendly experience for both attendees and organizers.
            </p>
          </div>
        </div>
      </section>

      {/* TEAM MEMBERS */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-4xl font-bold text-blue-900 text-center mb-12">
            Meet Our Team
          </h2>
          <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-4">
          {[
            { id: 1, name: "Alice", role: "Event Manager", icon: <FaUserTie /> },
            { id: 2, name: "Bob", role: "Marketing Lead", icon: <FaBullhorn /> },
            { id: 3, name: "Charlie", role: "Event Planner", icon: <FaCalendarAlt /> },
            { id: 4, name: "Diana", role: "Support Lead", icon: <FaHeadset /> },
          ].map((member) => (
            <div
              key={member.id}
              className="bg-blue-900/5 rounded-2xl shadow-md hover:shadow-xl p-6 text-center transition"
            >
              <div className="flex justify-center mb-4 text-5xl text-blue-900">{member.icon}</div>
              <img
                src="/team-placeholder.jpeg"
                alt={member.name}
                className="w-32 h-32 mx-auto rounded-full object-cover mb-4"
              />
              <h4 className="text-xl font-semibold text-blue-900">{member.name}</h4>
              <p className="text-gray-700 mt-2">{member.role}</p>
            </div>
          ))}
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
