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
  MenuItem,
  AppBar,
  Toolbar,
  Fab,
  Chip
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { useAuth } from '../context/AuthContext';
import { TaskStatus } from '../types';

interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  assignee: {
    username: string;
  } | null;
  project: {
    name: string;
  };
  createdAt: string;
}

const ItemType = 'TASK';

function TaskCard({ task, onStatusChange }: { task: Task, onStatusChange: (taskId: string, newStatus: TaskStatus) => void }) {
  const [{ isDragging }, drag] = useDrag({
    type: ItemType,
    item: { id: task.id, status: task.status },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case TaskStatus.TODO:
        return '#757575';
      case TaskStatus.IN_PROGRESS:
        return '#ff9800';
      case TaskStatus.COMPLETED:
        return '#4caf50';
      default:
        return '#2196f3';
    }
  };

  const getPriorityColor = () => {
    // Simulate random priority for demo
    const priorities = ['#f44336', '#ff9800', '#4caf50'];
    return priorities[parseInt(task.id) % 3];
  };

  return (
    <div ref={drag as any}>
      <Card
        sx={{
          mb: 2,
          opacity: isDragging ? 0.5 : 1,
          cursor: 'move',
          border: `2px solid ${getStatusColor(task.status)}`,
          '&:hover': {
            boxShadow: 3
          }
        }}
      >
      <CardContent sx={{ pb: 2 }}>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={1}>
          <Typography variant="h6" component="div" sx={{ fontSize: '1rem' }}>
            {task.title}
          </Typography>
          <Box
            sx={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              backgroundColor: getPriorityColor(),
              flexShrink: 0,
              ml: 1
            }}
          />
        </Box>
        
        <Typography variant="body2" color="text.secondary" paragraph>
          {task.description}
        </Typography>
        
        <Box mb={1}>
          <Chip
            label={task.project.name}
            size="small"
            variant="outlined"
            sx={{ mr: 1, fontSize: '0.7rem' }}
          />
          {task.assignee && (
            <Chip
              label={task.assignee.username}
              size="small"
              color="primary"
              sx={{ fontSize: '0.7rem' }}
            />
          )}
        </Box>
        
        <Typography variant="caption" color="text.secondary">
          Created: {new Date(task.createdAt).toLocaleDateString()}
        </Typography>
      </CardContent>
      </Card>
    </div>
  );
}

function DropZone({ 
  status, 
  title, 
  tasks, 
  onDrop, 
  onStatusChange 
}: { 
  status: TaskStatus, 
  title: string, 
  tasks: Task[], 
  onDrop: (taskId: string, newStatus: TaskStatus) => void,
  onStatusChange: (taskId: string, newStatus: TaskStatus) => void
}) {
  const [{ isOver }, drop] = useDrop({
    accept: ItemType,
    drop: (item: { id: string, status: TaskStatus }) => {
      if (item.status !== status) {
        onDrop(item.id, status);
      }
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  });

  const getColumnColor = (status: TaskStatus) => {
    switch (status) {
      case TaskStatus.TODO:
        return '#fafafa';
      case TaskStatus.IN_PROGRESS:
        return '#fff3e0';
      case TaskStatus.COMPLETED:
        return '#e8f5e8';
      default:
        return '#f5f5f5';
    }
  };

  return (
    <div ref={drop as any}>
      <Box
        sx={{
          minHeight: 500,
          p: 2,
          backgroundColor: isOver ? '#e3f2fd' : getColumnColor(status),
          border: isOver ? '2px dashed #2196f3' : '2px solid transparent',
          borderRadius: 2,
          transition: 'all 0.2s ease'
        }}
      >
      <Typography variant="h6" gutterBottom sx={{ textAlign: 'center', fontWeight: 'bold' }}>
        {title}
        <Chip
          label={tasks.length}
          size="small"
          sx={{ ml: 1 }}
        />
      </Typography>
      
      {tasks.map((task) => (
        <TaskCard key={task.id} task={task} onStatusChange={onStatusChange} />
      ))}
      </Box>
    </div>
  );
}

export default function TaskManagement() {
  const { logout } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([
    {
      id: '1',
      title: 'Design User Authentication',
      description: 'Create login and registration forms with validation',
      status: TaskStatus.COMPLETED,
      assignee: { username: 'sarah_jones' },
      project: { name: 'E-commerce Platform' },
      createdAt: '2025-09-01T10:00:00Z'
    },
    {
      id: '2',
      title: 'Implement Shopping Cart',
      description: 'Add items to cart and manage cart state',
      status: TaskStatus.IN_PROGRESS,
      assignee: { username: 'coordinator' },
      project: { name: 'E-commerce Platform' },
      createdAt: '2025-09-01T11:00:00Z'
    },
    {
      id: '3',
      title: 'Setup Payment Gateway',
      description: 'Integrate Stripe for secure payments',
      status: TaskStatus.TODO,
      assignee: null,
      project: { name: 'E-commerce Platform' },
      createdAt: '2025-09-02T09:00:00Z'
    },
    {
      id: '4',
      title: 'Mobile App Navigation',
      description: 'Implement tab navigation and screen routing',
      status: TaskStatus.IN_PROGRESS,
      assignee: { username: 'sarah_jones' },
      project: { name: 'Mobile App Development' },
      createdAt: '2025-09-02T14:30:00Z'
    },
    {
      id: '5',
      title: 'Push Notifications',
      description: 'Setup Firebase for push notifications',
      status: TaskStatus.TODO,
      assignee: null,
      project: { name: 'Mobile App Development' },
      createdAt: '2025-09-02T15:00:00Z'
    },
    {
      id: '6',
      title: 'Create Data Visualizations',
      description: 'Build charts and graphs for analytics',
      status: TaskStatus.COMPLETED,
      assignee: { username: 'coordinator' },
      project: { name: 'Data Analytics Dashboard' },
      createdAt: '2025-08-28T10:00:00Z'
    },
    {
      id: '7',
      title: 'API Rate Limiting',
      description: 'Implement rate limiting for API endpoints',
      status: TaskStatus.TODO,
      assignee: { username: 'sarah_jones' },
      project: { name: 'API Integration Project' },
      createdAt: '2025-09-03T08:30:00Z'
    },
    {
      id: '8',
      title: 'Error Handling',
      description: 'Add comprehensive error handling for API calls',
      status: TaskStatus.IN_PROGRESS,
      assignee: { username: 'coordinator' },
      project: { name: 'API Integration Project' },
      createdAt: '2025-09-03T09:00:00Z'
    }
  ]);

  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    project: 'E-commerce Platform'
  });

  const handleDrop = (taskId: string, newStatus: TaskStatus) => {
    setTasks(tasks.map(task =>
      task.id === taskId ? { ...task, status: newStatus } : task
    ));
  };

  const handleCreate = () => {
    const newTask: Task = {
      id: Date.now().toString(),
      title: formData.title,
      description: formData.description,
      status: TaskStatus.TODO,
      assignee: null,
      project: { name: formData.project },
      createdAt: new Date().toISOString()
    };
    setTasks([...tasks, newTask]);
    setOpen(false);
    setFormData({ title: '', description: '', project: 'E-commerce Platform' });
  };

  const todoTasks = tasks.filter(task => task.status === TaskStatus.TODO);
  const inProgressTasks = tasks.filter(task => task.status === TaskStatus.IN_PROGRESS);
  const completedTasks = tasks.filter(task => task.status === TaskStatus.COMPLETED);

  return (
    <DndProvider backend={HTML5Backend}>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Task Management - Kanban Board
          </Typography>
          <Button color="inherit" onClick={() => window.location.href = '/dashboard'}>
            Back to Dashboard
          </Button>
          <Button color="inherit" onClick={logout}>
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4">
            Kanban Board
          </Typography>
          <Box>
            <Typography variant="body2" color="text.secondary">
              Total Tasks: {tasks.length} | Completed: {completedTasks.length} | In Progress: {inProgressTasks.length}
            </Typography>
          </Box>
        </Box>

        <Box display="grid" gridTemplateColumns="1fr 1fr 1fr" gap={3}>
          <DropZone
            status={TaskStatus.TODO}
            title="To Do"
            tasks={todoTasks}
            onDrop={handleDrop}
            onStatusChange={handleDrop}
          />
          <DropZone
            status={TaskStatus.IN_PROGRESS}
            title="In Progress"
            tasks={inProgressTasks}
            onDrop={handleDrop}
            onStatusChange={handleDrop}
          />
          <DropZone
            status={TaskStatus.COMPLETED}
            title="Completed"
            tasks={completedTasks}
            onDrop={handleDrop}
            onStatusChange={handleDrop}
          />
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
          <DialogTitle>Create New Task</DialogTitle>
          <DialogContent>
            <TextField
              autoFocus
              margin="dense"
              label="Task Title"
              fullWidth
              variant="outlined"
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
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
            <TextField
              margin="dense"
              label="Project"
              fullWidth
              variant="outlined"
              select
              value={formData.project}
              onChange={(e) => setFormData({...formData, project: e.target.value})}
            >
              <MenuItem value="E-commerce Platform">E-commerce Platform</MenuItem>
              <MenuItem value="Mobile App Development">Mobile App Development</MenuItem>
              <MenuItem value="Data Analytics Dashboard">Data Analytics Dashboard</MenuItem>
              <MenuItem value="API Integration Project">API Integration Project</MenuItem>
            </TextField>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button 
              onClick={handleCreate}
              disabled={!formData.title.trim()}
            >
              Create Task
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </DndProvider>
  );
}