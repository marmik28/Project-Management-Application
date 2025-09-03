import React from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Box,
  Button,
  AppBar,
  Toolbar
} from '@mui/material';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';

export default function Dashboard() {
  const { user, logout } = useAuth();

  const getRoleDisplayName = (role: UserRole) => {
    switch (role) {
      case UserRole.ADMIN:
        return 'Administrator';
      case UserRole.PROJECT_MANAGER:
        return 'Project Manager';
      case UserRole.COORDINATOR:
        return 'Coordinator';
      default:
        return 'User';
    }
  };

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Project Management System
          </Typography>
          <Typography variant="body1" sx={{ mr: 2 }}>
            Welcome, {user?.username} ({getRoleDisplayName(user?.role || UserRole.COORDINATOR)})
          </Typography>
          <Button color="inherit" onClick={logout}>
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Dashboard
        </Typography>

        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h5" component="div" gutterBottom>
                  Welcome!
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  You are logged in as {getRoleDisplayName(user?.role || UserRole.COORDINATOR)}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {user?.role === UserRole.ADMIN && (
            <Grid item xs={12} md={4}>
              <Card>
                <CardContent>
                  <Typography variant="h5" component="div" gutterBottom>
                    User Management
                  </Typography>
                  <Typography variant="body2" color="text.secondary" paragraph>
                    Manage users and assign roles
                  </Typography>
                  <Button variant="contained" size="small">
                    Manage Users
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          )}

          {(user?.role === UserRole.ADMIN || user?.role === UserRole.PROJECT_MANAGER) && (
            <Grid item xs={12} md={4}>
              <Card>
                <CardContent>
                  <Typography variant="h5" component="div" gutterBottom>
                    Projects
                  </Typography>
                  <Typography variant="body2" color="text.secondary" paragraph>
                    Create and manage projects
                  </Typography>
                  <Button variant="contained" size="small">
                    View Projects
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          )}

          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h5" component="div" gutterBottom>
                  Tasks
                </Typography>
                <Typography variant="body2" color="text.secondary" paragraph>
                  View and update your tasks
                </Typography>
                <Button variant="contained" size="small">
                  View Tasks
                </Button>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Box sx={{ mt: 4 }}>
          <Typography variant="h6" gutterBottom>
            System Information
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Backend API: Running on port 3001<br />
            Frontend: Running on port 5000<br />
            GraphQL Endpoint: /graphql
          </Typography>
        </Box>
      </Container>
    </>
  );
}