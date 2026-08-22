import React from 'react';
import { BrowserRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom';
import { Landmark, Activity, Map, LayoutDashboard, Search, LogOut } from 'lucide-react';
import CitizenRequest from './pages/CitizenRequest';
import TrackRequest from './pages/TrackRequest';
import Dashboard from './pages/Dashboard';
import AdminLogin from './pages/AdminLogin';

function App() {
  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUsername');
    window.location.href = '/login';
  };

  return (
    <BrowserRouter>
      <div className="app-container">
        <nav className="navbar">
          <NavLink to="/" className="nav-brand">
            <Landmark size={28} color="#3b82f6" />
            CivicPulse AI
          </NavLink>
          
          <div className="nav-links">
            <NavLink 
              to="/" 
              className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
              end
            >
              <div style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
                <Activity size={18} />
                Citizen Request
              </div>
            </NavLink>
            <NavLink 
              to="/track" 
              className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
            >
              <div style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
                <Search size={18} />
                Track My Requests
              </div>
            </NavLink>
            <NavLink 
              to="/dashboard" 
              className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
            >
              <div style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
                <LayoutDashboard size={18} />
                Policymaker Dashboard
              </div>
            </NavLink>
            {localStorage.getItem('adminToken') && (
              <button onClick={handleLogout} className="btn btn-outline" style={{padding: '0.5rem', marginLeft: '1rem', border: 'none'}}>
                <LogOut size={18} />
              </button>
            )}
          </div>
        </nav>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<CitizenRequest />} />
            <Route path="/track" element={<TrackRequest />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/login" element={<AdminLogin />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
