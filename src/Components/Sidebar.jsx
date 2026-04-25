// src/components/Sidebar.js
import React from "react";
import { Drawer, List, ListItem, ListItemIcon, ListItemText, Avatar, Typography, Button } from "@mui/material";
import AnalyticsIcon from "@mui/icons-material/Analytics";
import GroupIcon from "@mui/icons-material/Group";
import WorkspacePremiumIcon from "@mui/icons-material/WorkspacePremium";
import SettingsIcon from "@mui/icons-material/Settings";
import LogoutIcon from "@mui/icons-material/Logout";

const menuItems = [
  { text: "Analytics", icon: <AnalyticsIcon /> },
  { text: "Community", icon: <GroupIcon /> },
  { text: "Membership", icon: <WorkspacePremiumIcon /> },
  { text: "Settings", icon: <SettingsIcon /> },
];

function Sidebar() {
  return (
    <Drawer variant="permanent" sx={{ width: 240, flexShrink: 0 }}>
      <div style={{ padding: 16, textAlign: "center" }}>
        <Avatar alt="Hemanth Kumar" src="/profile.jpg" sx={{ width: 56, height: 56, margin: "auto" }} />
        <Typography variant="h6">Hemanth Kumar</Typography>
      </div>
      <List>
        {menuItems.map((item, index) => (
          <ListItem key={index} button> {/* ✅ Added unique key */}
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.text} />
          </ListItem>
        ))}
        <ListItem button>
          <ListItemIcon>
            <LogoutIcon />
          </ListItemIcon>
          <ListItemText primary="Logout" />
        </ListItem>
      </List>
    </Drawer>
  );
}

export default Sidebar;
