import React from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { useApp } from "./context/AppContext";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import MobileNav from "./components/MobileNav";
import CustomCursor from "./components/CustomCursor";

import Home from "./pages/Home";
import Explore from "./pages/Explore";
import ListingDetails from "./pages/ListingDetails";
import Login from "./pages/Login";
import Wishlist from "./pages/Wishlist";
import Checkout from "./pages/Checkout";
import BookingSuccess from "./pages/BookingSuccess";
import UserDashboard from "./pages/UserDashboard";
import HostDashboard from "./pages/HostDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import CreateListing from "./pages/CreateListing";
import EditListing from "./pages/EditListing";
import ProfileSettings from "./pages/ProfileSettings";
import NotFound from "./pages/NotFound";

function AppContent() {
  const location = useLocation();
  const { user, logout } = useApp();

  const isAuthPage = location.pathname === "/login";

  return (
    <div className="flex flex-col min-h-screen">
      {/* Premium custom trailing cursor pointer */}
      <CustomCursor />

      {/* Conditionally render Navbar */}
      {!isAuthPage && <Navbar user={user} onLogout={logout} />}

      {/* Main Page Content */}
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/listing/:id" element={<ListingDetails />} />
          <Route path="/login" element={<Login />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/checkout/:id" element={<Checkout />} />
          <Route path="/booking-success" element={<BookingSuccess />} />
          <Route path="/dashboard" element={<UserDashboard />} />
          <Route path="/host" element={<HostDashboard />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/listings/create" element={<CreateListing />} />
          <Route path="/listings/edit/:id" element={<EditListing />} />
          <Route path="/settings" element={<ProfileSettings />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>

      {/* Conditionally render Footer and Mobile Bottom Navigation */}
      {!isAuthPage && (
        <>
          <Footer />
          <MobileNav />
        </>
      )}

      {/* Persistent notifications toaster */}
      <Toaster position="bottom-right" reverseOrder={false} />
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;

