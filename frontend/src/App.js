import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import EventEditor from './components/EventEditor';
import StorylineEditor from './components/StorylineEditor';
import LiveMap from './components/LiveMap';
import { AuthProvider, useAuth } from './context/AuthContext';
import './App.css';

function PrivateRoute({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" />;
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/dashboard"
              element={
                <PrivateRoute>
                  <Dashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/events/:id/edit"
              element={
                <PrivateRoute>
                  <EventEditor />
                </PrivateRoute>
              }
            />
            <Route
              path="/events/:id/storyline"
              element={
                <PrivateRoute>
                  <StorylineEditor />
                </PrivateRoute>
              }
            />
            <Route
              path="/events/:id/live"
              element={
                <PrivateRoute>
                  <LiveMap />
                </PrivateRoute>
              }
            />
            <Route path="/" element={<Navigate to="/dashboard" />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
