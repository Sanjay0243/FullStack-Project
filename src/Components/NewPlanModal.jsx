import React, { useState } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button, Stepper, Step, StepLabel,
  Typography, TextField, Card, CardActionArea, CardContent, Checkbox, Slider, Box
} from "@mui/material";
import { DesktopDatePicker } from "@mui/x-date-pickers/DesktopDatePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { PlayCircleOutline, Code, Description } from "@mui/icons-material";
import dayjs from "dayjs";
import axios from "axios";

const steps = ["Goal", "Background", "Preference", "Time", "Settings"];

const NewPlanModal = ({ open, onClose, onPlanCreated }) => {
  const [activeStep, setActiveStep] = useState(0);
  const [goal, setGoal] = useState("");
  const [background, setBackground] = useState("");
  const [preferences, setPreferences] = useState([]);
  const [deadline, setDeadline] = useState(dayjs());
  const [hoursPerWeek, setHoursPerWeek] = useState(10);
  const [planName, setPlanName] = useState("");

  const togglePreference = (option) => {
    setPreferences((prev) =>
      prev.includes(option) ? prev.filter((p) => p !== option) : [...prev, option]
    );
  };

  const isStepComplete = () => {
    switch (activeStep) {
      case 0: return goal.trim() !== "";
      case 1: return background.trim() !== "";
      case 2: return preferences.length > 0;
      case 3: return deadline && hoursPerWeek > 0;
      case 4: return planName.trim() !== "";
      default: return false;
    }
  };

const handleNext = async () => {
  if (!isStepComplete()) return;

  if (activeStep < steps.length - 1) {
    setActiveStep(activeStep + 1);
  } else {
    const newPlan = { planName, goal, background, preferences, deadline: deadline.toISOString(), hoursPerWeek };
    const token = localStorage.getItem("token");

    try {
      const savePlanResponse = await axios.post("http://localhost:5000/api/plans/add", newPlan, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const planId = savePlanResponse.data.plan._id;

      const fetchResourcesResponse = await axios.post("http://localhost:5000/api/fetch-resources", { goal }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const resources = fetchResourcesResponse.data.resources;

      const resourcesWithPlanId = Object.entries(resources).flatMap(([category, items]) =>
        items.map(item => ({ ...item, planId, category }))
      );
      await axios.post("http://localhost:5000/api/resources/add", resourcesWithPlanId, {
        headers: { Authorization: `Bearer ${token}` },
      });

      onPlanCreated(savePlanResponse.data.plan);
      alert("Plan and resources created successfully!");
      onClose();
    } catch (error) {
      console.error("Error:", error);
      alert("Failed to create plan or save resources.");
    }
  }
};

  const handleBack = () => setActiveStep(activeStep - 1);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Create AI Plan</DialogTitle>
      <DialogContent dividers sx={{ minHeight: "400px" }}>
        <Stepper activeStep={activeStep} alternativeLabel>
          {steps.map((label) => (
            <Step key={label}><StepLabel>{label}</StepLabel></Step>
          ))}
        </Stepper>

        {activeStep === 0 && (
          <TextField
            label="What is Your Learning Goal?"
            fullWidth multiline rows={4}
            value={goal} onChange={(e) => setGoal(e.target.value)}
            margin="normal"
          />
        )}
        {activeStep === 1 && (
          <TextField
            label="Describe Your Background"
            fullWidth multiline rows={4}
            value={background} onChange={(e) => setBackground(e.target.value)}
            margin="normal"
          />
        )}
        {activeStep === 2 && (
          <Box display="flex" gap={2}>
            {[
              { label: "Video", description: "Visual learning", icon: <PlayCircleOutline /> },
              { label: "Project", description: "Learning by doing", icon: <Code /> },
              { label: "Article / Blog", description: "Online gems", icon: <Description /> },
            ].map((option) => (
              <Card
                key={option.label} variant="outlined"
                sx={{ border: preferences.includes(option.label) ? "2px solid #6200ea" : "1px solid #ddd" }}
              >
                <CardActionArea onClick={() => togglePreference(option.label)}>
                  <CardContent sx={{ textAlign: "center" }}>
                    {option.icon}
                    <Typography variant="h6">{option.label}</Typography>
                    <Typography variant="body2">{option.description}</Typography>
                    <Checkbox checked={preferences.includes(option.label)} />
                  </CardContent>
                </CardActionArea>
              </Card>
            ))}
          </Box>
        )}
        {activeStep === 3 && (
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <Typography variant="h6" sx={{ mt: 2 }}>Add time to your plan</Typography>
            <Typography variant="body1" sx={{ mt: 2 }}>1. Do you have a deadline for your plan?</Typography>
            <DesktopDatePicker
              label="Select Deadline" inputFormat="MMM DD YYYY"
              value={deadline} onChange={(newValue) => setDeadline(newValue)}
              slotProps={{ textField: { variant: "outlined", fullWidth: true, margin: "normal" } }}
            />
            <Typography variant="body1" sx={{ mt: 2 }}>2. How many hours can you spend per week?</Typography>
            <Slider
              value={hoursPerWeek} onChange={(e, newValue) => setHoursPerWeek(newValue)}
              aria-labelledby="continuous-slider" min={1} max={40} step={1} valueLabelDisplay="on" sx={{ mt: 2 }}
            />
          </LocalizationProvider>
        )}
        {activeStep === 4 && (
          <TextField
            label="Name for your plan"
            fullWidth value={planName}
            onChange={(e) => setPlanName(e.target.value)}
            margin="normal"
          />
        )}
      </DialogContent>
      <DialogActions>
        {activeStep > 0 && <Button onClick={handleBack} variant="outlined">Previous</Button>}
        <Button onClick={handleNext} variant="contained" disabled={!isStepComplete()}>
          {activeStep === steps.length - 1 ? "Generate" : "Next"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default NewPlanModal;