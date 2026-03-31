import React from 'react'
import './App.css'
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Hero from './assets/pages/landingPage'
import Registration from './assets/pages/registration';
import AboutUs from './assets/pages/aboutUs';
import ServicesPage from './assets/pages/Services';
import Events from './assets/pages/Events';
import MyTickets from './assets/pages/ViewPurchasedTickets';
import EventDetails from './assets/pages/EventDetails';
import Esewa from './assets/pages/Esewa';
import PaymentSuccess from './assets/pages/paymentSuccess';
import RegisterEvent from './assets/pages/registerEvent';
import ProtectedRoute from './components/protectedRoute';

function App() {
  return (
    <>
      <Router>
        <Routes>
          <Route path="/" element={<Hero />} />
          <Route path='/register' element={<Registration />}/>
          <Route path='/aboutUs' element={<AboutUs />}/>
           <Route path='/services' element={<ServicesPage />}/>
          <Route path='/events' element={<Events />}/>
          <Route path='/myTickets' element={<MyTickets />}/>
          <Route path='/events/:eventId' element={<EventDetails />}/>
          <Route path='/payment' element={<Esewa />}/>
          <Route path='/paymentSuccess' element={<PaymentSuccess />}/>
          <Route path='/eventReq' element={<ProtectedRoute><RegisterEvent /></ProtectedRoute>}/>
          <Route path='/registerEvent' element={<ProtectedRoute><RegisterEvent /></ProtectedRoute>}/>
        </Routes>
      </Router>
    </>
  )
}

export default App
