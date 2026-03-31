// App.jsx
import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './App.css';
import AdminLogin from './assets/pages/login';
import AdminDashboard from './assets/pages/AdminDashboard';
import AddEvent from './assets/pages/AddEvent';
import Bookings from './assets/pages/Bookings';
import AdminLayout from './assets/pages/mainlayout';
import EventRegistrations from './assets/pages/Registration';
import SettingsPage from './assets/pages/Setting';

function App() {
  const [count, setCount] = useState(0);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminLayout />}>
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="events" element={<AddEvent />} />
          <Route path="registrations" element={<EventRegistrations />} />
          <Route path="bookings" element={<Bookings />} />
           <Route path="settings" element={<SettingsPage />} />
          <Route index element={<AdminDashboard />} />

        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
