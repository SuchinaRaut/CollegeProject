import React from 'react'
import {Link} from 'react-router-dom';

export default function Header() {
    const token = localStorage.getItem("authToken"); 
  return (
    <nav className="bg-white shadow-md py-4 px-6 flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold text-amber-400">EventManager</Link>
        
        <div className="space-x-6">
          <Link to="/aboutUs" className="hover:text-blue-500 text-gray-600">About Us</Link>
          <Link to="/services" className="hover:text-blue-500 text-gray-600">Services</Link>
          <Link to="/events" className="hover:text-blue-500 text-gray-600">Events</Link>
          <Link to="/register" className="hover:text-blue-500 text-gray-600">Contact</Link>
          <Link to="/myTickets" className="hover:text-blue-500 text-gray-600">MyTickets</Link>
          {token ? (
              <Link
                to="/eventReq"
                className="hover:text-blue-500 text-gray-600"
              >
                Event Request Form
              </Link>
            ) : (
              <Link
                to="/login"
                className="text-gray-400 hover:text-blue-500"
                title="Login to access"
              >
                Event Request Form
              </Link>
            )}

        </div>
        </nav>
  )
}
