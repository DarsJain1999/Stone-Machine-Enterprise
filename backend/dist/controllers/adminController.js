"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAdminReport = void 0;
const index_1 = require("../index");
const getAdminReport = async (req, res) => {
    try {
        // Fetch all invoices and expenses
        const invoices = await index_1.prisma.invoice.findMany({
            select: { total_amount: true, createdAt: true },
        });
        const expenses = await index_1.prisma.expense.findMany({
            select: { amount: true, createdAt: true },
        });
        // Simple grouping by month (current year)
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const revenueData = new Array(12).fill(0);
        const expenseData = new Array(12).fill(0);
        const currentYear = new Date().getFullYear();
        let totalRevenue = 0;
        let totalExpenses = 0;
        invoices.forEach((inv) => {
            const date = new Date(inv.createdAt);
            const amount = Number(inv.total_amount);
            totalRevenue += amount;
            if (date.getFullYear() === currentYear) {
                revenueData[date.getMonth()] += amount;
            }
        });
        expenses.forEach((exp) => {
            const date = new Date(exp.createdAt);
            const amount = Number(exp.amount);
            totalExpenses += amount;
            if (date.getFullYear() === currentYear) {
                expenseData[date.getMonth()] += amount;
            }
        });
        // Format for Chart.js
        const chartData = {
            labels: months,
            datasets: [
                {
                    label: 'Revenue',
                    data: revenueData,
                    backgroundColor: '#ffd165',
                    borderColor: '#ffd165',
                    fill: true,
                    tension: 0.4,
                },
                {
                    label: 'Expenses',
                    data: expenseData,
                    backgroundColor: '#ef476f',
                    borderColor: '#ef476f',
                    fill: true,
                    tension: 0.4,
                },
            ],
        };
        res.json({
            chartData,
            totalRevenue,
            totalExpenses,
            netEfficiency: totalRevenue > 0 ? ((totalRevenue - totalExpenses) / totalRevenue) * 100 : 0
        });
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to generate report' });
    }
};
exports.getAdminReport = getAdminReport;
