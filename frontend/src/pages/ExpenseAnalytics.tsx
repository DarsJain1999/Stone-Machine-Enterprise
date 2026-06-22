import React, { useEffect, useState } from 'react';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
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
} from 'chart.js';
import { Receipt, TrendingUp, Zap, Truck, Settings, ArrowUpRight, ArrowDownRight, Loader2 } from 'lucide-react';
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
  Legend
);

const ExpenseAnalytics = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await api.get('/admin/report');
        setData(response.data);
      } catch (error) {
        console.error('Failed to fetch analytics:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const expenseBreakdown = {
    labels: ['Machinery', 'Logistics', 'Energy', 'Raw Materials'],
    datasets: [{
      data: [45000, 22000, 15000, 38000],
      backgroundColor: ['#ffd165', '#eab308', '#ffdf9a', '#c3c7cb'],
      borderWidth: 0,
    }]
  };

  if (loading) return (
    <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
      <motion.div 
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        className="w-12 h-12 border-2 border-primary/20 border-t-primary rounded-full"
      />
      <p className="text-xs font-bold text-primary uppercase tracking-[0.3em] animate-pulse">Analyzing Financial Pulse...</p>
    </div>
  );

  const transactions = data?.recentInvoices || [];

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-2xl font-bold flex items-center gap-3">
            <Receipt className="text-primary" size={28} />
            Data & Expense Analytics
          </h3>
          <p className="text-sm text-marble/50 mt-1">Real-time expenditure tracking and revenue correlation.</p>
        </div>
        <div className="card !py-2 !px-4 flex items-center gap-3 bg-primary/10 border-primary/20">
          <Zap size={16} className="text-primary" />
          <span className="text-[10px] font-bold text-primary uppercase">8% Potential Savings Identified</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="card text-center">
          <p className="text-[10px] font-bold opacity-40 uppercase mb-2">Total Expenditure</p>
          <p className="text-2xl font-bold text-marble">₹{(data?.totalExpenses || 0).toLocaleString()}</p>
          <p className="text-[10px] text-error flex items-center justify-center gap-1 mt-1">
            <ArrowUpRight size={10} /> +2.4%
          </p>
        </div>
        <div className="card text-center">
          <p className="text-[10px] font-bold opacity-40 uppercase mb-2">Total Revenue</p>
          <p className="text-2xl font-bold text-marble">₹{(data?.totalRevenue || 0).toLocaleString()}</p>
          <p className="text-[10px] text-primary flex items-center justify-center gap-1 mt-1">
            <ArrowDownRight size={10} /> -5.1%
          </p>
        </div>
        <div className="card text-center">
          <p className="text-[10px] font-bold opacity-40 uppercase mb-2">Net Profit</p>
          <p className="text-2xl font-bold text-marble">₹{(data?.netProfit || 0).toLocaleString()}</p>
          <p className="text-[10px] text-marble/40 flex items-center justify-center gap-1 mt-1">
            STABLE
          </p>
        </div>
        <div className="card text-center">
          <p className="text-[10px] font-bold opacity-40 uppercase mb-2">Transactions</p>
          <p className="text-2xl font-bold text-marble">{data?.transactionCount || 0}</p>
          <p className="text-[10px] text-error flex items-center justify-center gap-1 mt-1">
            <ArrowUpRight size={10} /> +12%
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card">
          <h4 className="text-sm font-bold mb-6 uppercase tracking-widest opacity-60">Revenue vs Operating Costs</h4>
          <div className="h-[350px]">
             <Bar 
               data={{
                 labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                 datasets: [
                   { label: 'Revenue', data: [80000, 95000, 110000, 105000, 125000, 140000], backgroundColor: '#ffd165' },
                   { label: 'Operating Costs', data: [60000, 65000, 70000, 68000, 72000, 75000], backgroundColor: '#31394d' }
                 ]
               }} 
               options={{ maintainAspectRatio: false, scales: { x: { grid: { display: false } }, y: { grid: { color: '#31394d' } } } }}
             />
          </div>
        </div>

        <div className="card">
          <h4 className="text-sm font-bold mb-6 uppercase tracking-widest opacity-60">Cost Allocation</h4>
          <div className="h-[300px] flex justify-center">
            <Doughnut data={expenseBreakdown} options={{ maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: '#c3c7cb', font: { size: 10 } } } } }} />
          </div>
        </div>
      </div>

      <div className="card">
        <h4 className="text-sm font-bold mb-6 uppercase tracking-widest opacity-60">Recent Transaction Records</h4>
        <div className="space-y-4">
          {transactions.length > 0 ? transactions.map((tx: any) => (
            <div key={tx.id} className="bg-surface p-4 rounded-industrial border border-surface-bright flex justify-between items-center group hover:border-primary/30 transition-all">
              <div className="flex gap-4 items-center">
                <div className="w-10 h-10 bg-surface-bright rounded-industrial flex items-center justify-center text-primary">
                  <Receipt size={20} />
                </div>
                <div>
                  <p className="text-sm font-bold text-marble">{tx.invoiceNumber}</p>
                  <p className="text-[10px] text-marble/40 uppercase font-mono">
                    {tx.client?.businessName || 'GENERIC CLIENT'} • {new Date(tx.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-marble">₹{(Number(tx.total_amount) || 0).toLocaleString()}</p>
                <p className={`text-[10px] font-bold ${tx.payment_status === 'PAID' ? 'text-primary' : 'text-error'}`}>{tx.payment_status}</p>
              </div>
            </div>
          )) : (
            <div className="text-center py-12 border-2 border-dashed border-surface-bright rounded-industrial">
              <p className="text-[10px] text-marble/20 uppercase tracking-widest">No Recent Transactions Logged</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExpenseAnalytics;
