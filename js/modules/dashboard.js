/**
 * dashboard.js - Analytics generation and Chart.js binding
 */
import db from '../db.js';
import { getOverdueBorrows } from './borrows.js';

let categoryChart = null;
let trendChart = null;

export const getStats = async () => {
    const total = await db.books.count();
    const borrowed = await db.books.where('status').equals('borrowed').count();
    const available = total - borrowed;
    const overdue = (await getOverdueBorrows()).length;

    return { total, available, borrowed, overdue };
};

export const initCharts = async () => {
    const books = await db.books.toArray();
    const borrows = await db.borrows.toArray();

    renderCategoryChart(books);
    renderTrendChart(borrows);
};

const renderCategoryChart = (books) => {
    const categories = {};
    books.forEach(b => {
        categories[b.category] = (categories[b.category] || 0) + 1;
    });

    const ctx = document.getElementById('categoryChart')?.getContext('2d');
    if (!ctx) return;

    if (categoryChart) categoryChart.destroy();

    categoryChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(categories),
            datasets: [{
                data: Object.values(categories),
                backgroundColor: [
                    '#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'
                ],
                borderWidth: 0,
                hoverOffset: 10
            }]
        },
        options: {
            plugins: {
                legend: { position: 'bottom' }
            },
            cutout: '70%'
        }
    });
};

const renderTrendChart = (borrows) => {
    const months = {};
    borrows.forEach(b => {
        const month = b.borrowDate.substring(0, 7); // YYYY-MM
        months[month] = (months[month] || 0) + 1;
    });

    const ctx = document.getElementById('trendChart')?.getContext('2d');
    if (!ctx) return;

    if (trendChart) trendChart.destroy();

    const sortedMonths = Object.keys(months).sort();

    trendChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: sortedMonths,
            datasets: [{
                label: 'Borrows',
                data: sortedMonths.map(m => months[m]),
                borderColor: '#6366f1',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                fill: true,
                tension: 0.4,
                pointRadius: 4,
                pointBackgroundColor: '#6366f1'
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: { beginAtZero: true, grid: { display: false } },
                x: { grid: { display: false } }
            }
        }
    });
};
