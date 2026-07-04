import React from 'react';
import Layout from '../Layouts/Layout';
import { LineChart, DonutChart, StackedBarChart } from '../Components/CustomCharts';

export default function Dashboard({ stats, charts, recent_milk_logs }) {
    // Custom style maps for background accents
    const statCardsData = [
        {
            title: "Total Herd Size",
            value: stats.total_animals,
            subtitle: `${stats.cows} Cows · ${stats.buffalo} Buffalo · ${stats.calves} Calves`,
            icon: "🐄",
            color: "#F59E0B"
        },
        {
            title: "Today's Milk Yield",
            value: `${stats.today_milk} L`,
            trend: stats.milk_trend_percent,
            trendLabel: "vs yesterday",
            icon: "🥛",
            color: "#34D399"
        },
        {
            title: "Today's Expenses",
            value: `Rs. ${stats.today_expenses}`,
            subtitle: "Feed + direct costs",
            icon: "💸",
            color: "#F87171"
        },
        {
            title: "Today's Dung Revenue",
            value: `Rs. ${stats.today_dung_revenue}`,
            subtitle: `${stats.today_dung} kg collected`,
            icon: "🌱",
            color: "#60A5FA"
        }
    ];

    return (
        <Layout activeTab="dashboard">
            {/* Header */}
            <div className="header-wrapper">
                <div className="header-title">
                    <h1>Dashboard</h1>
                    <p>Overview of your dairy farm operations and metrics</p>
                </div>
            </div>

            {/* Core Stats Grid */}
            <div className="stat-grid">
                {statCardsData.map((card, idx) => (
                    <div key={idx} className="stat-card" style={{ '--border-gradient': card.color }}>
                        <div className="stat-card-header">
                            <span className="stat-card-title">{card.title}</span>
                            <span className="stat-card-icon">{card.icon}</span>
                        </div>
                        <div className="stat-card-value">{card.value}</div>
                        {card.trend !== undefined ? (
                            <div className="stat-card-trend">
                                <span className={card.trend >= 0 ? "trend-up" : "trend-down"}>
                                    {card.trend >= 0 ? "↑" : "↓"} {Math.abs(card.trend)}%
                                </span>
                                <span style={{ color: 'var(--text-muted)' }}>{card.trendLabel}</span>
                            </div>
                        ) : (
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{card.subtitle}</div>
                        )}
                    </div>
                ))}
            </div>

            {/* Chart Grid - Top row (Operations Trends) */}
            <div className="chart-grid">
                <div className="chart-card">
                    <LineChart
                        title="Milk Production Trends (Last 15 Days)"
                        data={charts.milk_production}
                        xKey="date"
                        yKeys={['Morning', 'Evening', 'Total']}
                        colors={['#F59E0B', '#A78BFA', '#34D399']}
                        yUnit="L"
                    />
                </div>
                <div className="chart-card">
                    <LineChart
                        title="Financial Summary (Last 15 Days)"
                        data={charts.financials}
                        xKey="date"
                        yKeys={['Revenue', 'Expenses', 'Net']}
                        colors={['#34D399', '#F87171', '#60A5FA']}
                        yUnit=" Rs"
                    />
                </div>
            </div>

            {/* Chart Grid - Bottom row (Breakdowns & Feed) */}
            <div className="chart-grid">
                <div className="chart-card" style={{ minHeight: '300px' }}>
                    <DonutChart
                        title="Expense Breakdown (Last 30 Days)"
                        data={charts.expenses_pie}
                    />
                </div>
                <div className="chart-card" style={{ minHeight: '300px' }}>
                    <DonutChart
                        title="Dung Disposal & Sales (Last 30 Days)"
                        data={charts.dung_pie}
                    />
                </div>
                <div className="chart-card" style={{ minHeight: '300px' }}>
                    <StackedBarChart
                        title="Feed Consumption Trends (Last 7 Days)"
                        data={charts.food_consumption}
                        xKey="date"
                        keys={['Green Food', 'Sarki Pend', 'Gahu Bhussa', 'Goli Pend', 'Barli']}
                        colors={['#10B981', '#3B82F6', '#F59E0B', '#A78BFA', '#EC4899']}
                    />
                </div>
            </div>

            {/* Recent activity log table */}
            <div className="table-card">
                <div className="table-header">
                    <h2 className="table-title">Recent Milk Yield Logs</h2>
                </div>
                <div className="table-responsive">
                    <table className="custom-table">
                        <thead>
                            <tr>
                                <th>Animal Tag</th>
                                <th>Type</th>
                                <th>Session</th>
                                <th>Yield Quantity</th>
                                <th>Logged Time</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recent_milk_logs.map((log) => (
                                <tr key={log.id}>
                                    <td style={{ fontWeight: '700' }}>{log.tag_number}</td>
                                    <td>
                                        <span className="badge badge-sold" style={{ padding: '0.15rem 0.5rem' }}>
                                            {log.type}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={`badge badge-${log.session.toLowerCase()}`}>
                                            {log.session}
                                        </span>
                                    </td>
                                    <td style={{ fontWeight: '700' }}>{log.quantity} Liters</td>
                                    <td style={{ color: 'var(--text-secondary)' }}>{log.time}</td>
                                </tr>
                            ))}
                            {recent_milk_logs.length === 0 && (
                                <tr>
                                    <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                                        No milk yields logged today yet
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </Layout>
    );
}
