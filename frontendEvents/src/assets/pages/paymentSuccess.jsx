import React from "react";
import { useLocation, Link } from "react-router-dom";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

export default function PaymentSuccess() {
  const location = useLocation();
  // Optionally parse payment data from query string
  // const params = new URLSearchParams(location.search);
  // const data = params.get('data');

  return (
    <>
      <Header />
      <div className="min-h-screen flex flex-col items-center justify-center bg-green-50 py-12 px-4">
        <div className="bg-white rounded-2xl shadow-lg p-10 max-w-md w-full text-center">
          <h1 className="text-3xl font-bold text-green-700 mb-4">Payment Successful!</h1>
          <p className="text-lg text-gray-700 mb-6">
            Thank you for your payment. Your event registration is confirmed.<br/>
            You can now export Your ticket.
          </p>
          <Link to="/events" className="inline-block bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition">
            Back to Events
          </Link>
        </div>
      </div>
      <Footer />
    </>
  );
}
