import React, { useState, useEffect } from "react";
import { Button, Typography, Container, Grid, Box } from "@mui/material";
import { useNavigate } from "react-router-dom";
import NewPlanModal from "./NewPlanModal";
import ProjectCard from "./ProjectCard";
import axios from "axios";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);

function Dashboard() {
  const [modalOpen, setModalOpen] = useState(false);
  const [plans, setPlans] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    axios
      .get("http://localhost:5000/api/plans", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((response) => setPlans(response.data))
      .catch((error) => {
        console.error("Error fetching plans:", error);
        if (error.response?.status === 401) navigate("/login");
      });
  }, [navigate]);

  const formatTimestamp = (date) => {
    if (!date) return "N/A";
    return dayjs(date).fromNow();
  };

  const handleDeletePlan = async (planId) => {
    const token = localStorage.getItem("token");
    try {
      const response = await axios.delete(`http://localhost:5000/api/plans/${planId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.status === 200) {
        setPlans(plans.filter((plan) => plan._id !== planId));
      }
    } catch (error) {
      console.error("Error deleting plan:", error);
    }
  };

  const handleNewPlanCreated = (newPlan) => {
    setPlans([...plans, newPlan]);
  };

  return (
    <Container>
      <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ my: 2 }}>
        <Typography variant="h5">Welcome to AI Tutor</Typography>
        <Button variant="contained" onClick={() => setModalOpen(true)}>
          + New Plan
        </Button>
      </Box>

      <Grid container spacing={2}>
        {plans.map((plan) => (
          <Grid item xs={12} sm={6} md={4} key={plan._id}>
            <ProjectCard
              title={plan.planName}
              tasks={Math.floor(Math.random() * 10)}
              daysAgo={formatTimestamp(plan.updatedAt || plan.createdAt)}
              image="https://via.placeholder.com/150"
              status="In Progress"
              planId={plan._id}
              onDelete={handleDeletePlan}
              onClick={() => navigate(`/tasks/${plan._id}`)}
            />
          </Grid>
        ))}
      </Grid>

      <NewPlanModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onPlanCreated={handleNewPlanCreated}
      />
    </Container>
  );
}

export default Dashboard;