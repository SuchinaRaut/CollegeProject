import React, { useState } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { FaBars, FaTachometerAlt, FaCalendarAlt, FaUsers, FaTicketAlt, FaCog } from 'react-icons/fa';

export default function AdminLayout() {
  const [isOpen, setIsOpen] = useState(true);

  const menuItems = [
    { name: 'Dashboard', icon: <FaTachometerAlt />, path: 'dashboard' },
    { name: 'Events', icon: <FaCalendarAlt />, path: 'events' },
    { name: 'Bookings', icon: <FaTicketAlt />, path: 'bookings' },
    { name: 'Registrations', icon: <FaUsers />, path: 'registrations' },
    { name: 'Settings', icon: <FaCog />, path: 'settings' },
  ];

  return (
    <div className="min-h-screen flex bg-gray-100">
      {/* SIDEBAR */}
      <aside
        className={`bg-blue-900 text-white transition-all duration-300 flex flex-col ${
          isOpen ? 'w-64' : 'w-16'
        }`}
      >
        {/* Logo / Toggle */}
        <div className="flex items-center justify-between p-6 border-b border-blue-800">
          <h2 className={`text-2xl font-bold ${isOpen ? 'block' : 'hidden'}`}>
            Evently Admin
          </h2>
          <button
            className="text-white md:hidden"
            onClick={() => setIsOpen(!isOpen)}
          >
            <FaBars />
          </button>
        </div>

        {/* Menu */}
        <nav className="flex flex-col mt-6 px-2 space-y-2">
          {menuItems.map((item) => (
            <NavLink
              key={item.name}
              to={`/admin/${item.path}`}
              className={({ isActive }) =>
                `flex items-center gap-3 p-2 rounded-md transition-colors ${
                  isActive ? 'bg-amber-400 text-blue-900 font-semibold' : 'hover:bg-blue-800'
                }`
              }
            >
              <span className="text-lg">{item.icon}</span>
              {isOpen && <span>{item.name}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Collapse Button */}
        <div className="mt-auto p-4">
          <button
            className="flex items-center gap-2 text-sm hover:text-amber-400 transition"
            onClick={() => setIsOpen(!isOpen)}
          >
            <FaBars />
            {isOpen && <span>Collapse</span>}
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 p-6 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
