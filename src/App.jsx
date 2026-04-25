import React, { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, useNavigate } from "react-router-dom";
import { Grid, Box } from "@mui/material";
import Sidebar from "./Components/Sidebar";
import Dashboard from "./Components/Dashboard";
import TaskPage from "./Components/TaskPage";
import Register from "./Components/Register";
import Login from "./Components/Login";

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      navigate("/login");
    }
  }, [token, navigate]);

  return token ? children : null;
};

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        {/* Protected Dashboard Route */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Box sx={{ display: "flex", height: "100vh" }}>
                <Grid container>
                  <Grid item xs={2}>
                    <Sidebar />
                  </Grid>
                  <Grid
                    item
                    xs={10}
                    sx={{
                      background: "linear-gradient(135deg, #f9e1e1 0%, #e1e9f9 50%, #f0e4f9 100%)",
                      minHeight: "100vh",
                    }}
                  >
                    <Dashboard />
                  </Grid>
                </Grid>
              </Box>
            </ProtectedRoute>
          }
        />
        {/* Protected TaskPage Route */}
        <Route
          path="/tasks/:id"
          element={
            <ProtectedRoute>
              <TaskPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;