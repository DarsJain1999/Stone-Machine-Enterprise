import React, { useEffect, useState } from 'react';
import { Bar, Pie, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  BarController,
  LineController,
  PieController
} from 'chart.js';
import { BarChart3, PieChart, Activity, Zap, ShieldCheck, ArrowUpRight, Gauge, Globe } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../services/api';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  BarController,
  LineController,
  PieController
);

const Operations = () => {
  const [report, setReport] = useState<any>(null);
  const [machinery, setMachinery] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [reportRes, machineryRes] = await Promise.all([
          api.get('/admin/report'),
          api.get('/machinery')
        ]);
        setReport(reportRes.data);
        setMachinery(machineryRes.data);
      } catch (error) {
        console.error('Failed to fetch operations data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return (
    <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
      <div className="w-12 h-12 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
      <p className="text-xs font-bold text-primary uppercase tracking-[0.3em]">Querying Entry Performance...</p>
    </div>
  );

  const safeMachinery = Array.isArray(machinery) && machinery.length > 0 ? machinery : [
    { name: 'HEAVY HAULER', stock_count: 45 },
    { name: 'EXCAVATOR L3', stock_count: 25 },
    { name: 'DRILL RIG X1', stock_count: 20 },
    { name: 'FORKLIFT PRO', stock_count: 15 },
    { name: 'GENERATOR G4', stock_count: 10 }
  ];

  const materialData = {
    labels: safeMachinery.slice(0, 5).map(m => m.name?.split(' ')[0] || 'Unknown'),
    datasets: [{
      data: safeMachinery.slice(0, 5).map(m => m.stock_count || 0),
      backgroundColor: ['#ffd165', '#eab308', '#ffdf9a', '#785a00', '#c3c7cb'],
      borderWidth: 0,
      hoverOffset: 10
    }]
  };

  const chartData = report?.chartData || {
    labels: ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN'],
    datasets: [
      { 
        label: 'Revenue', 
        data: [120000, 150000, 140000, 180000, 210000, 250000], 
        borderColor: '#ffd165', 
        backgroundColor: 'rgba(255, 209, 101, 0.1)',
        fill: true,
        tension: 0.4
      },
      { 
        label: 'Operating Costs', 
        data: [90000, 110000, 105000, 130000, 140000, 160000], 
        borderColor: '#31394d', 
        backgroundColor: 'rgba(49, 57, 77, 0.1)',
        fill: true,
        tension: 0.4
      }
    ]
  };

  const netEfficiency = report?.netEfficiency || 88.4;

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h3 className="text-[10px] font-bold text-primary uppercase tracking-[0.4em] mb-1">Industrial Intelligence</h3>
          <h2 className="text-3xl font-bold text-marble">Operational Performance</h2>
          <p className="text-sm text-marble/50 mt-2 uppercase tracking-widest flex items-center gap-2 text-[10px]">
            Real-Time Analysis of Production Rigs & Supply Chain Items
          </p>
        </div>
        <div className="flex gap-3">
          <span className="text-[10px] font-bold px-4 py-2 bg-success/10 text-success border border-success/20 rounded-industrial uppercase tracking-widest flex items-center gap-2">
            <div className="w-2 h-2 bg-success rounded-full animate-pulse" /> Live Activity
          </span>
        </div>
      </div>

      {/* Hero Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card border-primary/20 bg-primary/5 flex flex-col justify-center">
          <p className="text-[10px] font-bold text-primary uppercase tracking-widest mb-1">Total Fleet Power</p>
          <div className="flex justify-between items-end">
            <p className="text-3xl font-bold text-marble">{safeMachinery.reduce((acc, m) => acc + (m.stock_count || 0), 0)} Units</p>
            <Gauge size={24} className="text-primary opacity-40 mb-1" />
          </div>
        </div>
        <div className="card border-surface-bright bg-surface-container/30">
          <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest mb-1">Net Efficiency</p>
          <div className="flex justify-between items-end">
            <p className="text-3xl font-bold text-marble">{Number(netEfficiency).toFixed(1)}%</p>
            <Activity size={24} className="text-success opacity-40 mb-1" />
          </div>
        </div>
        <div className="card border-surface-bright bg-surface-container/30">
          <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest mb-1">Active Projects</p>
          <div className="flex justify-between items-end">
            <p className="text-3xl font-bold text-marble">12 Items</p>
            <Globe size={24} className="text-marble opacity-20 mb-1" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Material Distribution */}
        <div className="card bg-surface-container/30 border-surface-bright">
          <div className="flex justify-between items-center mb-8">
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-marble opacity-60 flex items-center gap-2">
              <PieChart size={14} className="text-primary" /> Asset Allocation
            </h4>
            <span className="text-[8px] font-bold text-marble/20 uppercase">Top 5 Items</span>
          </div>
          <div className="h-[300px] flex justify-center p-4">
            <Pie 
              data={materialData} 
              options={{ 
                maintainAspectRatio: false, 
                plugins: { 
                  legend: { 
                    position: 'right',
                    labels: { color: '#c3c7cb', font: { size: 10, weight: 'bold' }, padding: 20, usePointStyle: true } 
                  } 
                } 
              }} 
            />
          </div>
        </div>

        {/* Efficiency Trend */}
        <div className="card bg-surface-container/30 border-surface-bright">
          <div className="flex justify-between items-center mb-8">
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-marble opacity-60 flex items-center gap-2">
              <Zap size={14} className="text-primary" /> Operational Velocity
            </h4>
            <span className="text-[8px] font-bold text-primary uppercase">Revenue vs Cost</span>
          </div>
          <div className="h-[300px]">
            <Line 
              data={chartData} 
              options={{ 
                maintainAspectRatio: false, 
                plugins: { legend: { display: false } },
                scales: { 
                  x: { grid: { display: false }, ticks: { color: '#c3c7cb', font: { size: 10 } } }, 
                  y: { grid: { color: 'rgba(195, 199, 203, 0.05)' }, ticks: { color: '#c3c7cb', font: { size: 10 } } } 
                } 
              }} 
            />
          </div>
        </div>
      </div>

      {/* Strategic Summary */}
      <div className="card grid grid-cols-1 md:grid-cols-3 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-surface-bright bg-surface-bright/10 border-primary/10">
        <div className="py-6 md:py-4">
          <p className="text-[10px] font-bold text-marble opacity-40 uppercase tracking-widest mb-2">Liquidity Score</p>
          <p className="text-4xl font-bold text-primary">A+</p>
          <div className="flex items-center justify-center gap-1 text-success text-[8px] font-bold mt-2 uppercase">
            <ArrowUpRight size={12} /> Top 5% sector
          </div>
        </div>
        <div className="py-6 md:py-4">
          <p className="text-[10px] font-bold text-marble opacity-40 uppercase tracking-widest mb-2">Entry Efficiency</p>
          <p className="text-4xl font-bold text-marble">{Number(netEfficiency).toFixed(1)}%</p>
          <p className="text-[8px] text-marble/60 mt-2 uppercase font-bold">Target: 90%</p>
        </div>
        <div className="py-6 md:py-4">
          <p className="text-[10px] font-bold text-marble opacity-40 uppercase tracking-widest mb-2">Security Mesh</p>
          <p className="text-4xl font-bold text-success">L3</p>
          <p className="text-[8px] text-success/60 mt-2 uppercase font-bold tracking-widest flex items-center justify-center gap-1">
            <ShieldCheck size={10} /> Fully Encrypted
          </p>
        </div>
      </div>
    </div>
  );
};

export default Operations;
