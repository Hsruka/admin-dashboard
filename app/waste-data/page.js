// app/waste-data/page.js
'use client';

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { DataGrid } from '@mui/x-data-grid';

const columns = [
  { field: 'id', headerName: 'ID', width: 90 },
  { field: 'username', headerName: 'User', width: 150, cellClassName: 'username-cell' },
  { field: 'waste_type', headerName: 'Waste Type', width: 150, cellClassName: 'waste-type-cell' },
  {
    field: 'createdAt',
    headerName: 'Timestamp',
    width: 220,
    renderCell: (params) => {
      if (params.row && params.row.createdAt) {
        const date = new Date(params.row.createdAt);
        return (
            <span>
                {date.toLocaleDateString('th-TH')} {date.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}
            </span>
        );
      }
      return 'N/A';
    },
  },
  {
    field: 'imageUrl',
    headerName: 'Image',
    width: 130, // ปรับความกว้างเล็กน้อย
    renderCell: (params) => (
      params.row.imageUrl ? (
        <img 
          src={params.row.imageUrl} 
          alt={params.row.waste_type || 'Waste'}
          style={{ 
            height: '90px', // กำหนดความสูงรูปภาพ
            width: '100%', 
            objectFit: 'contain', // ให้รูปภาพพอดีกับกรอบ
            padding: '5px 0'
          }} 
        />
      ) : 'No Image'
    ),
  },
];

export default function WasteDataPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('https://waste-sorter-backend-api.onrender.com/api/admin/waste/all', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        console.log('Waste Data Check:', res.data);
        setData(res.data);
      } catch (error) {
        console.error('Failed to fetch waste data', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div style={{ height: 650, width: '100%' }}>
      <h1>Waste Data Management</h1>
      <p style={{marginBottom: '1rem'}}>ข้อมูลขยะทั้งหมดจากผู้ใช้งาน</p>
      <div style={{
          height: '100%',
          background: '#ffffff',
          borderRadius: '8px',
          boxShadow: '0 4px 8px rgba(0,0,0,0.1)'
      }}>
        <DataGrid
            rows={data}
            columns={columns}
            initialState={{
                pagination: {
                  paginationModel: {
                    pageSize: 10,
                  },
                },
              }}
            pageSizeOptions={[10, 20, 50]}
            loading={loading}
            sx={{
                border: 'none',
                '& .MuiDataGrid-cell:hover': {
                  color: 'primary.main',
                },
            }}
        />
      </div>
    </div>
  );
}