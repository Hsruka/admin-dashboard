// app/data-verification/page.js
'use client';

import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { DataGrid } from '@mui/x-data-grid';
import { Alert } from '@mui/material';

// รายการประเภทขยะ
const wasteTypes = ['Recycle', 'General', 'Hazardous', 'Organic'];

export default function DataVerificationPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ show: false, message: '', severity: 'success' });

  const fetchWasteData = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('https://waste-sorter-backend-api.onrender.com/api/admin/waste/all', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRows(res.data);
    } catch (error) {
      console.error('Failed to fetch waste data', error);
      setAlert({ show: true, message: 'Failed to fetch data.', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWasteData();
  }, []);

  // ฟังก์ชันนี้จะถูกเรียกเมื่อแก้ไขแถวเสร็จ
  const processRowUpdate = useCallback(async (newRow) => {
    const token = localStorage.getItem('token');
    try {
      // ส่งคำขอ PUT ไปยัง API ที่เราสร้างไว้
      await axios.put(
        `https://waste-sorter-backend-api.onrender.com/api/admin/waste/${newRow.id}`,
        { waste_type: newRow.waste_type }, // ส่งเฉพาะข้อมูลที่อัปเดต
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setAlert({ show: true, message: `Record #${newRow.id} updated successfully!`, severity: 'success' });
      return newRow; // คืนค่าแถวใหม่เพื่อให้ DataGrid อัปเดต
    } catch (error) {
      console.error('Failed to update waste data', error);
      setAlert({ show: true, message: 'Failed to update record.', severity: 'error' });
      throw error; // บอก DataGrid ว่าการอัปเดตล้มเหลว
    }
  }, []);

  const columns = [
    { field: 'id', headerName: 'ID', width: 90 },
    { field: 'username', headerName: 'User', width: 150 },
    {
      field: 'waste_type',
      headerName: 'Waste Type (Click to Edit)',
      width: 200,
      editable: true,
      type: 'singleSelect',
      valueOptions: wasteTypes,
    },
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
      width: 130, // ปรับความกว้าง
      renderCell: (params) => (
        params.row.imageUrl ? (
          <img 
            src={params.row.imageUrl} 
            alt={params.row.waste_type || 'Waste'}
            style={{ 
              height: '90px', // กำหนดความสูง
              width: '100%', 
              objectFit: 'contain', 
              padding: '5px 0'
            }} 
          />
        ) : 'No Image'
      ),
    },
  ];

  return (
    <div style={{ height: 650, width: '100%' }}>
      <h1>Data Verification & Correction</h1>
      <p>ดับเบิลคลิกที่ช่อง "Waste Type" เพื่อแก้ไขข้อมูลให้ถูกต้อง</p>
      
      {alert.show && (
        <Alert 
          severity={alert.severity} 
          onClose={() => setAlert({ ...alert, show: false })}
          style={{ marginBottom: '1rem' }}
        >
          {alert.message}
        </Alert>
      )}

      <div style={{ height: '100%', background: '#fff', borderRadius: '8px' }}>
        <DataGrid
          rows={rows}
          columns={columns}
          loading={loading}
          processRowUpdate={processRowUpdate}
          onProcessRowUpdateError={(error) => console.error(error)}
        />
      </div>
    </div>
  );
}