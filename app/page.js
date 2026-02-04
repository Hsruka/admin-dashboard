// app/page.js
'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { Pie, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS, ArcElement, Tooltip, Legend,
  CategoryScale, LinearScale, BarElement
} from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { Grid, Paper, Typography, Box } from '@mui/material';

ChartJS.register(
    ArcElement, Tooltip, Legend, ChartDataLabels,
    CategoryScale, LinearScale, BarElement
);

export default function DashboardPage() {
    const router = useRouter();
    
    const [statsData, setStatsData] = useState(null);
    const [kpiData, setKpiData] = useState(null);
    const [userStatsData, setUserStatsData] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            router.push('/login');
            return;
        }
        
        const headers = { Authorization: `Bearer ${token}` };

        // 1. ดึงข้อมูลกราฟวงกลม
        const fetchStats = async () => {
            try {
                const res = await axios.get('https://waste-sorter-backend-api.onrender.com/api/admin/waste/stats', { headers });
                const labels = res.data.map(item => item.waste_type);
                const data = res.data.map(item => item.count);
                
                setStatsData({
                    labels,
                    datasets: [{
                        label: '# of Wastes',
                        data,
                        backgroundColor: [
                            'rgba(255, 99, 132, 0.7)', 'rgba(54, 162, 235, 0.7)',
                            'rgba(255, 206, 86, 0.7)', 'rgba(75, 192, 192, 0.7)',
                            'rgba(153, 102, 255, 0.7)', 'rgba(255, 159, 64, 0.7)',
                        ],
                        borderColor: [
                            'rgba(255, 99, 132, 1)', 'rgba(54, 162, 235, 1)',
                            'rgba(255, 206, 86, 1)', 'rgba(75, 192, 192, 1)',
                            'rgba(153, 102, 255, 1)', 'rgba(255, 159, 64, 1)',
                        ],
                        borderWidth: 1,
                    }]
                });
            } catch (error) {
                console.error("Failed to fetch pie stats", error);
            }
        };

        // 2. ดึงข้อมูลการ์ดสรุป
        const fetchKpiData = async () => {
            try {
                const res = await axios.get('https://waste-sorter-backend-api.onrender.com/api/admin/kpi-stats', { headers });
                setKpiData(res.data);
            } catch (error) {
                console.error("Failed to fetch kpi stats", error);
            }
        };

        // 3. ดึงข้อมูลกราฟแท่ง
        const fetchUserStats = async () => {
            try {
                const res = await axios.get('https://waste-sorter-backend-api.onrender.com/api/admin/user/stats', { headers });
                const labels = res.data.map(item => item.username);
                const data = res.data.map(item => item.count);
                setUserStatsData({
                    labels,
                    datasets: [{
                        label: 'จำนวนการทิ้ง',
                        data,
                        backgroundColor: 'rgba(75, 192, 192, 0.7)',
                        borderColor: 'rgba(75, 192, 192, 1)',
                        borderWidth: 1,
                    }]
                });
            } catch (error) {
                console.error("Failed to fetch user stats", error);
            }
        };

        fetchStats();
        fetchKpiData();
        fetchUserStats();
    }, [router]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        router.push('/login');
    };

    // --- Options สำหรับ Pie Chart ---
    const pieChartOptions = {
        plugins: {
            legend: { position: 'top' },
            datalabels: {
                formatter: (value, context) => {
                    const dataset = context.chart.data.datasets[0];
                    const total = dataset.data.reduce((sum, val) => sum + val, 0);
                    if (total === 0) return '0%';
                    const percentage = (value / total * 100).toFixed(0) + '%';
                    return percentage;
                },
                color: '#fff',
                font: { weight: 'bold', size: 16 },
            },
        },
        maintainAspectRatio: false, 
    };

    // ▼▼▼ นี่คือส่วนที่แก้ไข ▼▼▼
    // --- Options สำหรับ Bar Chart ---
    const barChartOptions = {
        responsive: true,
        plugins: {
            legend: { display: false }, 
            title: {
                display: true,
                text: '5 ผู้ใช้งานที่ทิ้งขยะมากที่สุด',
                font: { size: 16 }
            },
            datalabels: {
                 display: true, // <--- เปลี่ยนจาก false เป็น true
                 color: '#333', // <--- ตั้งค่าสีตัวอักษร
                 anchor: 'end', // <--- ตำแหน่ง (สุดแท่ง)
                 align: 'top' // <--- จัดให้อยู่ด้านบน
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                ticks: { stepSize: 1 }
            }
        },
        maintainAspectRatio: false,
    };
    // ▲▲▲ สิ้นสุดส่วนที่แก้ไข ▲▲▲

    // --- Component สำหรับการ์ด KPI ---
    const KpiCard = ({ title, value, color = '#333' }) => (
        <Paper style={{ padding: '1.5rem', textAlign: 'center', height: '60%' }}>
            <Typography variant="h6" style={{ color: '#555'}}>{title}</Typography>
            <Typography variant="h3" style={{ fontWeight: 'bold', color: color }}>
                {value === null ? '...' : value}
            </Typography>
        </Paper>
    );

    return (
        <div>
            <h1>Dashboard</h1>

            {/* ส่วนแสดงผลการ์ด KPI */}
            <Grid container spacing={3} style={{ marginBottom: '2rem' }}>
                <Grid item xs={12} sm={4}>
                    <KpiCard title="ขยะทั้งหมด" value={kpiData ? kpiData.totalWaste : null} color="#007bff" />
                </Grid>
                <Grid item xs={12} sm={4}>
                    <KpiCard title="ขยะที่เพิ่มวันนี้" value={kpiData ? kpiData.todayWaste : null} color="#28a745" />
                </Grid>
                <Grid item xs={12} sm={4}>
                    <KpiCard title="ผู้ใช้งานทั้งหมด" value={kpiData ? kpiData.totalUsers : null} color="#ffc107" />
                </Grid>
            </Grid>

            {/* ส่วนแสดงผล Charts */}
            <Grid container spacing={3}>
                
                {/* --- กราฟวงกลม --- */}
                <Grid item xs={12} md={5}>
                    <Paper style={{ padding: '1.5rem', textAlign: 'center', height: '100%' }}>
                        <h2>ภาพรวมประเภทขยะ (%)</h2>
                        <Box style={{ height: '330px', margin: 'auto' }}>
                            {statsData ? <Pie data={statsData} options={pieChartOptions} /> : <p>Loading chart...</p>}
                        </Box>
                    </Paper>
                </Grid>
                
                {/* --- กราฟแท่ง --- */}
                <Grid item xs={12} md={7}>
                     <Paper style={{ padding: '1.5rem', textAlign: 'center', height: '100%' }}>
                        <h2>สถิติผู้ใช้งาน</h2>
                        <Box style={{ height: '330px', margin: 'auto' }}>
                            {userStatsData ? <Bar data={userStatsData} options={barChartOptions} /> : <p>Loading chart...</p>}
                        </Box>
                    </Paper>
                </Grid>
            </Grid>

            <div style={{ marginTop: '5rem' }}>
                <button onClick={handleLogout}>Logout</button>
            </div>
        </div>
    );
}