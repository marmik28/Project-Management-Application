import React, { useState } from 'react';
import {
  Container,
  Typography,
  Card,
  CardContent,
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  AppBar,
  Toolbar,
  Fab
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useAuth } from '../context/AuthContext';

interface Project {
  id: string;
  name: string;
  description: string;
  owner: {
    username: string;
  };
  taskCount: number;
  completedTasks: number;
  createdAt: string;
}

export default function ProjectManagement() {
  const { logout } = useAuth();
  const [projects, setProjects] = useState<Project[]>([
    {
      id: '1',
      name: 'E-commerce Platform',
      description: 'Building a complete e-commerce solution with React and Node.js',
      owner: { username: 'project_manager' },
      taskCount: 12,
      completedTasks: 8,
      createdAt: '2025-09-01T10:00:00Z'
    },
    {
      id: '2',
      name: 'Mobile App Development',
      description: 'Cross-platform mobile application using React Native',
      owner: { username: 'admin' },
      taskCount: 8,
      completedTasks: 3,
      createdAt: '2025-09-02T14:30:00Z'
    },
    {
      id: '3',
      name: 'Data Analytics Dashboard',
      description: 'Real-time analytics dashboard for business intelligence',
      owner: { username: 'project_manager' },
      taskCount: 15,
      completedTasks: 12,
      createdAt: '2025-08-28T09:15:00Z'
    },
    {
      id: '4',
      name: 'API Integration Project',
      description: 'Integrating third-party APIs for enhanced functionality',
      owner: { username: 'admin' },
      taskCount: 6,
      completedTasks: 2,
      createdAt: '2025-09-03T08:00:00Z'
    }
  ]);

  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });

  const handleCreate = () => {
    const newProject: Project = {
      id: Date.now().toString(),
      name: formData.name,
      description: formData.description,
      owner: { username: 'current_user' },
      taskCount: 0,
      completedTasks: 0,
      createdAt: new Date().toISOString()
    };
    setProjects([...projects, newProject]);
    setOpen(false);
    setFormData({ name: '', description: '' });
  };

  const handleDelete = (projectId: string) => {
    setProjects(projects.filter(p => p.id !== projectId));
  };

  const getProgressPercentage = (completed: number, total: number) => {
    return total > 0 ? Math.round((completed / total) * 100) : 0;
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 80) return '#4caf50';
    if (percentage >= 50) return '#ff9800';
    return '#f44336';
  };

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Project Management
          </Typography>
          <Button color="inherit" onClick={() => window.location.href = '/dashboard'}>
            Back to Dashboard
          </Button>
          <Button color="inherit" onClick={logout}>
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4">
            Projects
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
          {projects.map((project) => {
            const progress = getProgressPercentage(project.completedTasks, project.taskCount);
            return (
              <Card key={project.id} sx={{ minWidth: 350, flex: '1 1 300px' }}>
                <CardContent>
                  <Typography variant="h6" component="div" gutterBottom>
                    {project.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" paragraph>
                    {project.description}
                  </Typography>
                  
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      Owner: {project.owner.username}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Created: {new Date(project.createdAt).toLocaleDateString()}
                    </Typography>
                  </Box>

                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" sx={{ mb: 1 }}>
                      Progress: {project.completedTasks}/{project.taskCount} tasks
                    </Typography>
                    <Box 
                      sx={{
                        width: '100%',
                        height: 8,
                        backgroundColor: '#e0e0e0',
                        borderRadius: 4,
                        overflow: 'hidden'
                      }}
                    >
                      <Box
                        sx={{
                          width: `${progress}%`,
                          height: '100%',
                          backgroundColor: getProgressColor(progress),
                          transition: 'width 0.3s ease'
                        }}
                      />
                    </Box>
                    <Typography 
                      variant="body2" 
                      sx={{ 
                        mt: 0.5,
                        color: getProgressColor(progress),
                        fontWeight: 'bold'
                      }}
                    >
                      {progress}% Complete
                    </Typography>
                  </Box>

                  <Box display="flex" gap={1}>
                    <Button size="small" variant="outlined">
                      View Tasks
                    </Button>
                    <Button 
                      size="small" 
                      color="error"
                      onClick={() => handleDelete(project.id)}
                    >
                      Delete
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            );
          })}
        </Box>

        <Fab
          color="primary"
          aria-label="add"
          sx={{ position: 'fixed', bottom: 16, right: 16 }}
          onClick={() => setOpen(true)}
        >
          <AddIcon />
        </Fab>

        <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Create New Project</DialogTitle>
          <DialogContent>
            <TextField
              autoFocus
              margin="dense"
              label="Project Name"
              fullWidth
              variant="outlined"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
            />
            <TextField
              margin="dense"
              label="Description"
              fullWidth
              variant="outlined"
              multiline
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button 
              onClick={handleCreate}
              disabled={!formData.name.trim()}
            >
              Create Project
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </>
  );
}