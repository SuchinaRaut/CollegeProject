import { Link } from 'react-router-dom';

export default function SideBar() {
  return (
    <aside className="hidden md:flex flex-col w-64 bg-blue-900 text-white p-6">
      <h2 className="text-2xl font-bold mb-8">Evently Admin</h2>

      <nav className="flex flex-col space-y-4">
        <Link to="/admin/dashboard" className="hover:text-amber-400 transition">
          Dashboard
        </Link>
        <Link to="/admin/events" className="hover:text-amber-400 transition">
          Events
        </Link>
        <Link to="/admin/bookings" className="hover:text-amber-400 transition">
          Bookings
        </Link>
        <Link to="/admin/registrations" className="hover:text-amber-400 transition">
          Registrations
        </Link>
        <Link to="/admin/settings" className="hover:text-amber-400 transition">
          Settings
        </Link>
      </nav>
    </aside>
  );
}
