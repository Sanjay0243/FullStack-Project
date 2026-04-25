import React from "react";
import { Card, CardMedia, CardContent, Typography, Chip, IconButton } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";

function ProjectCard({ title, tasks, daysAgo, image, status, planId, onDelete, onClick }) {
  return (
    <Card sx={{ position: "relative" }}>
      <CardMedia
        component="img"
        height="140"
        image={image}
        alt={title}
        onClick={onClick} // Navigate when image is clicked
        sx={{ cursor: "pointer" }}
      />
      <CardContent onClick={onClick} sx={{ cursor: "pointer" }}>
        <Typography variant="h6">{title}</Typography>
        <Typography variant="body2">
          {tasks} tasks • Created {daysAgo}
        </Typography>
        <Chip label={status} variant="outlined" sx={{ mt: 1 }} />
      </CardContent>
      <IconButton
        onClick={(e) => {
          e.stopPropagation(); // Prevent card click from triggering navigation
          onDelete(planId); // Call delete function with planId
        }}
        sx={{ position: "absolute", bottom: 8, right: 8 }}
        color="error"
      >
        <DeleteIcon />
      </IconButton>
    </Card>
  );
}

export default ProjectCard;
