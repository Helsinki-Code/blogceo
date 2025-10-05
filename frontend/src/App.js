import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import axios from "axios";
import "@/App.css";
import LandingPage from "@/pages/LandingPage";
import Dashboard from "@/pages/Dashboard";
import BlogEmpireDetail from "@/pages/BlogEmpireDetail";
import LaunchBlog from "@/pages/LaunchBlog";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const api = axios.create({
  baseURL: API,
  withCredentials: true,
});

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for session_id in URL fragment
    const hash = window.location.hash;
    if (hash.includes('session_id=')) {
      const sessionId = hash.split('session_id=')[1].split('&')[0];
      processSessionId(sessionId);
      return;
    }

    // Check existing session
    checkSession();
  }, []);

  const processSessionId = async (sessionId) => {
    try {
      const response = await api.post('/auth/session-data', {}, {
        headers: { 'X-Session-ID': sessionId }
      });
      setUser(response.data.user);
      window.history.replaceState({}, document.title, window.location.pathname);
    } catch (error) {
      console.error('Failed to process session:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkSession = async () => {
    try {
      const response = await api.get('/auth/session');
      setUser(response.data.user);
    } catch (error) {
      console.log('No active session');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
      setUser(null);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <p>Initializing AI Command Center...</p>
      </div>
    );
  }

  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={
            user ? <Navigate to="/dashboard" /> : <LandingPage />
          } />
          <Route path="/dashboard" element={
            user ? <Dashboard user={user} onLogout={handleLogout} /> : <Navigate to="/" />
          } />
          <Route path="/launch" element={
            user ? <LaunchBlog user={user} /> : <Navigate to="/" />
          } />
          <Route path="/empire/:empireId" element={
            user ? <BlogEmpireDetail user={user} /> : <Navigate to="/" />
          } />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;