import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Typography, List, ListItem, ListItemText, CircularProgress, Box, Checkbox,
  IconButton, Menu, MenuItem, Divider, Link
} from "@mui/material";
import { ArrowBack, MoreVert } from "@mui/icons-material";
import axios from "axios";

const TaskPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [resources, setResources] = useState(null);
  const [goal, setGoal] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedResource, setSelectedResource] = useState(null);
  const [checkedResources, setCheckedResources] = useState({});
  const [anchorEl, setAnchorEl] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    Promise.all([
      axios.get(`http://localhost:5000/api/plans/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
      axios.get(`http://localhost:5000/api/resources/plan/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
    ])
      .then(([planResponse, resourcesResponse]) => {
        setGoal(planResponse.data.goal);
        const groupedResources = resourcesResponse.data.reduce((acc, resource) => {
          if (!acc[resource.category]) acc[resource.category] = [];
          acc[resource.category].push(resource);
          return acc;
        }, { articles: [], blogs: [], videos: [], courses: [] });
        setResources(groupedResources);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching plan or resources:", error);
        if (error.response?.status === 401) navigate("/login");
        setLoading(false);
      });
  }, [id, navigate]);

  const getYouTubeVideoId = (url) => {
    const regex = /(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]+)/;
    const match = url.match(regex);
    return match ? match[1] : null;
  };

  const handleResourceClick = (resource) => {
    setSelectedResource(resource);
  };

  const handleCheckboxChange = (resourceId) => {
    setCheckedResources((prev) => ({
      ...prev,
      [resourceId]: !prev[resourceId]
    }));
  };

  const handleMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    // Add logout logic here (e.g., clear auth token, redirect to login)
    navigate("/login");
    handleMenuClose();
  };

  if (loading) return <CircularProgress />;

  return (
    <Box sx={{ display: "flex", height: "100vh" }}>
      {/* Sidebar */}
      <Box sx={{ width: 300, borderRight: "1px solid #ddd", p: 2, overflowY: "auto" }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Resources for {goal}
        </Typography>
        {resources &&
          Object.entries(resources).map(([category, items]) => (
            items.length > 0 && (
              <Box key={category}>
                <Typography variant="subtitle1" sx={{ mt: 2, fontWeight: "bold" }}>
                  {category.toUpperCase()}
                </Typography>
                <List>
                  {items.map((item, index) => (
                    <ListItem
                      key={index}
                      button
                      onClick={() => handleResourceClick(item)}
                      sx={{
                        bgcolor: selectedResource === item ? "#f0f0f0" : "transparent",
                        "&:hover": { bgcolor: "#f5f5f5" }
                      }}
                    >
                      <Checkbox
                        checked={!!checkedResources[item._id]}
                        onChange={() => handleCheckboxChange(item._id)}
                        onClick={(e) => e.stopPropagation()} // Prevent checkbox click from triggering ListItem click
                      />
                      <ListItemText primary={item.title} />
                    </ListItem>
                  ))}
                </List>
              </Box>
            )
          ))}
      </Box>

      {/* Main Content */}
      <Box sx={{ flex: 1, p: 2 }}>
        {/* Header */}
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
          <IconButton onClick={() => navigate("/")}>
            <ArrowBack />
          </IconButton>
          <IconButton onClick={handleMenuClick}>
            <MoreVert />
          </IconButton>
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
          >
            <MenuItem onClick={handleMenuClose}>User settings</MenuItem>
            <MenuItem onClick={handleMenuClose}>Export</MenuItem>
            <MenuItem onClick={handleMenuClose}>Upgrade</MenuItem>
            <Divider />
            <MenuItem onClick={handleLogout}>Log out</MenuItem>
          </Menu>
        </Box>

        {/* Selected Resource Display */}
        {selectedResource ? (
          <Box>
            <Typography variant="h5" sx={{ mb: 2 }}>
              {selectedResource.title}
            </Typography>
            {selectedResource.url.includes("youtube.com") || selectedResource.url.includes("youtu.be") ? (
              <Box>
                <iframe
                  width="560"
                  height="315"
                  src={`https://www.youtube.com/embed/${getYouTubeVideoId(selectedResource.url)}`}
                  title={selectedResource.title}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  style={{ maxWidth: "100%", marginBottom: "16px" }}
                ></iframe>
                <Typography variant="body2">{selectedResource.content || "No description available"}</Typography>
              </Box>
            ) : (
              <Box>
                <Link href={selectedResource.url} target="_blank" rel="noopener noreferrer" sx={{ display: "block", mb: 1 }}>
                  {selectedResource.url}
                </Link>
                <Typography variant="body2">{selectedResource.content || "No content available"}</Typography>
              </Box>
            )}
          </Box>
        ) : (
          <Typography variant="body1" color="textSecondary">
            Select a resource from the sidebar to view its details.
          </Typography>
        )}
      </Box>
    </Box>
  );
};

export default TaskPage;