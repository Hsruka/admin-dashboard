'use client';

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { DataGrid } from '@mui/x-data-grid';
import { Button, Select, MenuItem } from '@mui/material';

export default function UserManagementPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('https://waste-sorter-backend-api.onrender.com/api/users', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(res.data);
    } catch (error) {
      console.error('Failed to fetch users', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = async (id, newRole) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`https://waste-sorter-backend-api.onrender.com/api/users/${id}`,
        { role: newRole },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchUsers(); // Refresh data
    } catch (error) {
      console.error('Failed to update user role', error);
    }
  };

  const handleDeleteUser = async (id) => {
      if (window.confirm('Are you sure you want to delete this user? This cannot be undone.')) {
          try {
              const token = localStorage.getItem('token');
              await axios.delete(`https://waste-sorter-backend-api.onrender.com/api/users/${id}`,
                  { headers: { Authorization: `Bearer ${token}` } }
              );
              fetchUsers(); // Refresh data
          } catch (error) {
              const errorMsg = error.response?.data?.error || 'Failed to delete user';
              alert(errorMsg);
              console.error(errorMsg);
          }
      }
  };

  const columns = [
    { field: 'id', headerName: 'ID', width: 90 },
    { field: 'username', headerName: 'Username', width: 180 },
    { field: 'email', headerName: 'Email', width: 250 },
    {
      field: 'role',
      headerName: 'Role',
      width: 150,
      renderCell: (params) => (
        <Select
          value={params.row.role}
          onChange={(e) => handleRoleChange(params.id, e.target.value)}
          size="small"
          sx={{ width: '100%' }}
        >
          <MenuItem value="user">User</MenuItem>
          <MenuItem value="admin">Admin</MenuItem>
        </Select>
      ),
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 150,
      renderCell: (params) => (
        <Button
          variant="contained"
          color="secondary"
          size="small"
          onClick={() => handleDeleteUser(params.id)}
        >
          Delete
        </Button>
      ),
    },
  ];

  return (
    <div style={{ height: 600, width: '100%' }}>
      <h1>User Management</h1>
      <div style={{ height: '100%', background: '#fff', borderRadius: '8px', padding: '1rem' }}>
        <DataGrid
          rows={users}
          columns={columns}
          loading={loading}
          pageSizeOptions={[10, 20]}
        />
      </div>
    </div>
  );
}