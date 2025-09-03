import React, { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  AppBar,
  Toolbar
} from '@mui/material';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';

interface User {
  id: string;
  email: string;
  username: string;
  role: UserRole;
  createdAt: string;
}

export default function UserManagement() {
  const { user: currentUser, logout } = useAuth();
  const [users, setUsers] = useState<User[]>([
    {
      id: '1',
      email: 'admin@example.com',
      username: 'admin',
      role: UserRole.ADMIN,
      createdAt: '2025-09-03T10:00:00Z'
    },
    {
      id: '2',
      email: 'manager@example.com',
      username: 'project_manager',
      role: UserRole.PROJECT_MANAGER,
      createdAt: '2025-09-03T11:00:00Z'
    },
    {
      id: '3',
      email: 'coord@example.com',
      username: 'coordinator',
      role: UserRole.COORDINATOR,
      createdAt: '2025-09-03T12:00:00Z'
    },
    {
      id: '4',
      email: 'sarah@example.com',
      username: 'sarah_jones',
      role: UserRole.COORDINATOR,
      createdAt: '2025-09-03T13:00:00Z'
    }
  ]);

  const [open, setOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    role: UserRole.COORDINATOR
  });

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setFormData({
      email: user.email,
      username: user.username,
      role: user.role
    });
    setOpen(true);
  };

  const handleSave = () => {
    if (editingUser) {
      setUsers(users.map(u => 
        u.id === editingUser.id 
          ? { ...u, ...formData }
          : u
      ));
    }
    setOpen(false);
    setEditingUser(null);
  };

  const handleDelete = (userId: string) => {
    setUsers(users.filter(u => u.id !== userId));
  };

  const getRoleColor = (role: UserRole) => {
    switch (role) {
      case UserRole.ADMIN:
        return '#f44336';
      case UserRole.PROJECT_MANAGER:
        return '#ff9800';
      case UserRole.COORDINATOR:
        return '#4caf50';
      default:
        return '#2196f3';
    }
  };

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            User Management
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
            User Management
          </Typography>
        </Box>

        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Username</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Created</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>{user.username}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <Box 
                      sx={{ 
                        color: getRoleColor(user.role),
                        fontWeight: 'bold'
                      }}
                    >
                      {user.role.replace('_', ' ')}
                    </Box>
                  </TableCell>
                  <TableCell>
                    {new Date(user.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Button
                      size="small"
                      onClick={() => handleEdit(user)}
                      sx={{ mr: 1 }}
                    >
                      Edit Role
                    </Button>
                    {user.id !== currentUser?.id && (
                      <Button
                        size="small"
                        color="error"
                        onClick={() => handleDelete(user.id)}
                      >
                        Delete
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <Dialog open={open} onClose={() => setOpen(false)}>
          <DialogTitle>Edit User Role</DialogTitle>
          <DialogContent>
            <TextField
              margin="dense"
              label="Email"
              fullWidth
              variant="outlined"
              value={formData.email}
              disabled
            />
            <TextField
              margin="dense"
              label="Username"
              fullWidth
              variant="outlined"
              value={formData.username}
              disabled
            />
            <TextField
              margin="dense"
              label="Role"
              fullWidth
              variant="outlined"
              select
              value={formData.role}
              onChange={(e) => setFormData({...formData, role: e.target.value as UserRole})}
            >
              <MenuItem value={UserRole.ADMIN}>Administrator</MenuItem>
              <MenuItem value={UserRole.PROJECT_MANAGER}>Project Manager</MenuItem>
              <MenuItem value={UserRole.COORDINATOR}>Coordinator</MenuItem>
            </TextField>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>Save</Button>
          </DialogActions>
        </Dialog>
      </Container>
    </>
  );
}