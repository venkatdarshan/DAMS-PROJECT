import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { 
    FaFolderOpen, 
    FaCloudUploadAlt, 
    FaDownload, 
    FaShareAlt, 
    FaEye, 
    FaCalendarAlt, 
    FaChevronDown,
    FaFileAlt,
    FaArrowUp,
    FaArrowDown
} from "react-icons/fa";
import { Line, Doughnut } from "react-chartjs-2";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    Filler
} from "chart.js";

import { getReportsData } from "../../api/reportsApi";
import "./Reports.css";

// Register Chart.js components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    Filler
);

const Reports = () => {
    // Default dates: last 15 days
    const defaultEnd = new Date();
    const defaultStart = new Date();
    defaultStart.setDate(defaultEnd.getDate() - 15);

    const formatDateString = (date) => date.toISOString().split("T")[0];

    const [startDate, setStartDate] = useState(formatDateString(defaultStart));
    const [endDate, setEndDate] = useState(formatDateString(defaultEnd));
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState(null);

    const [showExportMenu, setShowExportMenu] = useState(false);

    useEffect(() => {
        fetchReports();
    }, []);

    const fetchReports = async () => {
        try {
            setLoading(true);
            const reportsData = await getReportsData(startDate, endDate);
            setData(reportsData);
        } catch (error) {
            toast.error(error?.message || "Failed to load reports data.");
        } finally {
            setLoading(false);
        }
    };

    const handleFilterSubmit = (e) => {
        e.preventDefault();
        fetchReports();
    };

    const handleExportCSV = () => {
        if (!data) return;

        // Generate simple CSV content for metrics
        let csvContent = "data:text/csv;charset=utf-8,";
        csvContent += "Metric,Value,Growth\n";
        csvContent += `Total Assets,${data.totalAssets.value},${data.totalAssets.growthPercentage}%\n`;
        csvContent += `Uploaded Assets,${data.uploadedAssets.value},${data.uploadedAssets.growthPercentage}%\n`;
        csvContent += `Downloaded Assets,${data.downloadedAssets.value},${data.downloadedAssets.growthPercentage}%\n`;
        csvContent += `Shared Assets,${data.sharedAssets.value},${data.sharedAssets.growthPercentage}%\n`;
        csvContent += `Total Views,${data.totalViews.value},${data.totalViews.growthPercentage}%\n\n`;

        csvContent += "Asset Upload Trend\nDate,Count\n";
        data.uploadTrend.forEach(t => {
            csvContent += `${t.date},${t.count}\n`;
        });
        csvContent += "\n";

        csvContent += "Assets By Type\nType,Count,Percentage\n";
        data.assetsByType.forEach(t => {
            csvContent += `${t.type},${t.count},${t.percentage}%\n`;
        });
        csvContent += "\n";

        csvContent += "Storage Usage\nType,Used GB,Percentage\n";
        data.storageUsage.storageByType.forEach(s => {
            csvContent += `${s.type},${s.sizeGB} GB,${s.percentage}%\n`;
        });
        csvContent += `Total Used,${data.storageUsage.usedStorageGB} GB,${data.storageUsage.usagePercentage}%\n`;
        csvContent += `Total Capacity,${data.storageUsage.totalStorageGB} GB,100%\n`;

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `DAMS_Reports_${startDate}_to_${endDate}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setShowExportMenu(false);
    };

    if (loading || !data) {
        return (
            <div className="reports-loading-container">
                <div className="spinner-border text-teal" role="status">
                    <span className="visually-hidden">Loading Reports...</span>
                </div>
                <p className="mt-2 text-muted">Analyzing system insights...</p>
            </div>
        );
    }

    // Chart configs
    const lineChartData = {
        labels: data.uploadTrend.map(t => t.date),
        datasets: [
            {
                label: "Uploaded Assets",
                data: data.uploadTrend.map(t => t.count),
                borderColor: "#10b981", // Emerald Green
                backgroundColor: "rgba(16, 185, 129, 0.1)",
                fill: true,
                tension: 0.4,
                pointBackgroundColor: "#10b981",
                pointBorderColor: "#fff",
                pointHoverRadius: 6,
            }
        ]
    };

    const lineChartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: "#1e293b",
                padding: 10,
                titleFont: { size: 12 },
                bodyFont: { size: 12 }
            }
        },
        scales: {
            x: {
                grid: { display: false },
                ticks: { color: "#64748b", font: { size: 10 } }
            },
            y: {
                grid: { color: "#e2e8f0" },
                ticks: { color: "#64748b", font: { size: 10 }, stepSize: 5 }
            }
        }
    };

    const typeColors = ["#10b981", "#3b82f6", "#ef4444", "#f59e0b", "#64748b"];

    const typeChartData = {
        labels: data.assetsByType.map(t => t.type),
        datasets: [
            {
                data: data.assetsByType.map(t => t.count),
                backgroundColor: typeColors,
                borderWidth: 2,
                borderColor: "#fff"
            }
        ]
    };

    const typeChartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "70%",
        plugins: {
            legend: { display: false }
        }
    };

    const storageChartData = {
        labels: data.storageUsage.storageByType.map(s => s.type),
        datasets: [
            {
                data: data.storageUsage.storageByType.map(s => s.sizeGB),
                backgroundColor: typeColors,
                borderWidth: 2,
                borderColor: "#fff"
            }
        ]
    };

    const storageChartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "70%",
        plugins: {
            legend: { display: false }
        }
    };

    // Calculate days range format for subtitle header
    const formatDateLabel = (str) => {
        const d = new Date(str);
        return d.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
    };

    return (
        <div className="reports-page">
            
            {/* Header bar */}
            <div className="reports-header-container">
                <div className="reports-header-text">
                    <h1>Reports</h1>
                    <p>Analyze and generate insights about your assets and activities.</p>
                </div>

                <div className="reports-header-actions">
                    <form onSubmit={handleFilterSubmit} className="reports-filter-form">
                        <div className="date-picker-wrapper">
                            <FaCalendarAlt className="calendar-icon" />
                            <input 
                                type="date" 
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="date-input"
                            />
                            <span className="date-separator">to</span>
                            <input 
                                type="date" 
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="date-input"
                            />
                            <button type="submit" className="filter-apply-btn">Apply</button>
                        </div>
                    </form>

                    <div className="export-menu-container">
                        <button 
                            className="export-dropdown-btn"
                            onClick={() => setShowExportMenu(!showExportMenu)}
                        >
                            <FaDownload /> Export Report <FaChevronDown />
                        </button>
                        {showExportMenu && (
                            <div className="export-dropdown-menu">
                                <button onClick={handleExportCSV}>Export as CSV</button>
                                <button onClick={() => window.print()}>Print / Save PDF</button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* KPI Cards Grid */}
            <div className="reports-kpi-grid">
                
                {/* 1. Total Assets */}
                <div className="kpi-card">
                    <div className="kpi-card-header">
                        <div className="kpi-icon-wrap kpi-green">
                            <FaFolderOpen />
                        </div>
                    </div>
                    <div className="kpi-card-body">
                        <h2>{data.totalAssets.value.toLocaleString()}</h2>
                        <p className="kpi-title">Total Assets</p>
                        <span className={`kpi-growth ${data.totalAssets.growthPercentage >= 0 ? "growth-up" : "growth-down"}`}>
                            {data.totalAssets.growthPercentage >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                            {" "}{Math.abs(data.totalAssets.growthPercentage)}% <span className="kpi-vs">vs last 15 days</span>
                        </span>
                    </div>
                </div>

                {/* 2. Uploaded Assets */}
                <div className="kpi-card">
                    <div className="kpi-card-header">
                        <div className="kpi-icon-wrap kpi-blue">
                            <FaCloudUploadAlt />
                        </div>
                    </div>
                    <div className="kpi-card-body">
                        <h2>{data.uploadedAssets.value.toLocaleString()}</h2>
                        <p className="kpi-title">Uploaded Assets</p>
                        <span className={`kpi-growth ${data.uploadedAssets.growthPercentage >= 0 ? "growth-up" : "growth-down"}`}>
                            {data.uploadedAssets.growthPercentage >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                            {" "}{Math.abs(data.uploadedAssets.growthPercentage)}% <span className="kpi-vs">vs last 15 days</span>
                        </span>
                    </div>
                </div>

                {/* 3. Downloaded Assets */}
                <div className="kpi-card">
                    <div className="kpi-card-header">
                        <div className="kpi-icon-wrap kpi-purple">
                            <FaDownload />
                        </div>
                    </div>
                    <div className="kpi-card-body">
                        <h2>{data.downloadedAssets.value.toLocaleString()}</h2>
                        <p className="kpi-title">Downloaded Assets</p>
                        <span className={`kpi-growth ${data.downloadedAssets.growthPercentage >= 0 ? "growth-up" : "growth-down"}`}>
                            {data.downloadedAssets.growthPercentage >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                            {" "}{Math.abs(data.downloadedAssets.growthPercentage)}% <span className="kpi-vs">vs last 15 days</span>
                        </span>
                    </div>
                </div>

                {/* 4. Shared Assets */}
                <div className="kpi-card">
                    <div className="kpi-card-header">
                        <div className="kpi-icon-wrap kpi-orange">
                            <FaShareAlt />
                        </div>
                    </div>
                    <div className="kpi-card-body">
                        <h2>{data.sharedAssets.value.toLocaleString()}</h2>
                        <p className="kpi-title">Shared Assets</p>
                        <span className={`kpi-growth ${data.sharedAssets.growthPercentage >= 0 ? "growth-up" : "growth-down"}`}>
                            {data.sharedAssets.growthPercentage >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                            {" "}{Math.abs(data.sharedAssets.growthPercentage)}% <span className="kpi-vs">vs last 15 days</span>
                        </span>
                    </div>
                </div>

                {/* 5. Total Views */}
                <div className="kpi-card">
                    <div className="kpi-card-header">
                        <div className="kpi-icon-wrap kpi-teal">
                            <FaEye />
                        </div>
                    </div>
                    <div className="kpi-card-body">
                        <h2>{data.totalViews.value.toLocaleString()}</h2>
                        <p className="kpi-title">Total Views</p>
                        <span className={`kpi-growth ${data.totalViews.growthPercentage >= 0 ? "growth-up" : "growth-down"}`}>
                            {data.totalViews.growthPercentage >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                            {" "}{Math.abs(data.totalViews.growthPercentage)}% <span className="kpi-vs">vs last 15 days</span>
                        </span>
                    </div>
                </div>

            </div>

            {/* Middle row: Trend, Type Distribution, Top Categories */}
            <div className="reports-middle-grid">
                
                {/* Upload Trend */}
                <div className="chart-panel-card trend-panel">
                    <div className="panel-header">
                        <h3>Asset Upload Trend</h3>
                        <span className="panel-subtitle">Daily</span>
                    </div>
                    <div className="panel-body line-chart-container">
                        <Line key={`${startDate}-${endDate}`} data={lineChartData} options={lineChartOptions} />
                    </div>
                </div>

                {/* Assets by Type */}
                <div className="chart-panel-card doughnut-panel">
                    <div className="panel-header">
                        <h3>Assets by Type</h3>
                    </div>
                    <div className="panel-body doughnut-flex">
                        <div className="doughnut-chart-wrapper">
                            <Doughnut key={JSON.stringify(data.assetsByType)} data={typeChartData} options={typeChartOptions} />
                            <div className="doughnut-center-label">
                                <span className="count-label">{data.totalAssets.value.toLocaleString()}</span>
                                <span className="text-label">Total</span>
                            </div>
                        </div>
                        <ul className="doughnut-legend">
                            {data.assetsByType.map((t, idx) => (
                                <li key={t.type}>
                                    <span className="legend-dot" style={{ backgroundColor: typeColors[idx] }} />
                                    <span className="legend-label">{t.type}</span>
                                    <span className="legend-value">{t.count} ({t.percentage}%)</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Top Categories */}
                <div className="chart-panel-card list-panel">
                    <div className="panel-header">
                        <h3>Top Categories</h3>
                        <Link to="/categories" className="panel-header-link">View All</Link>
                    </div>
                    <div className="panel-body list-body">
                        {data.topCategories.map((c) => (
                            <div className="category-item-row" key={c.name}>
                                <div className="category-details">
                                    <span className="category-icon-indicator"><FaFileAlt /></span>
                                    <span className="category-name-text">{c.name}</span>
                                </div>
                                <span className="category-count-badge">{c.count}</span>
                            </div>
                        ))}
                    </div>
                </div>

            </div>

            {/* Bottom Row: Recent Activity & Storage Usage */}
            <div className="reports-bottom-grid">
                
                {/* Recent Activity Report */}
                <div className="bottom-panel-card activity-table-panel">
                    <div className="panel-header border-bottom">
                        <h3>Recent Activity Report</h3>
                        <Link to="/activity" className="panel-header-link">View All Activity</Link>
                    </div>
                    <div className="panel-body no-padding table-responsive">
                        <table className="activity-report-table">
                            <thead>
                                <tr>
                                    <th>User</th>
                                    <th>Action</th>
                                    <th>Asset Name</th>
                                    <th>Type</th>
                                    <th>Date & Time</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.recentActivities.length > 0 ? (
                                    data.recentActivities.map((act, idx) => (
                                        <tr key={idx}>
                                            <td className="td-user">
                                                <div className={`user-avatar-circle avatar-bg-${(idx % 4) + 1}`}>
                                                    {act.userInitials}
                                                </div>
                                                <span className="user-name-text">{act.userFullName}</span>
                                            </td>
                                            <td>
                                                <span className={`action-badge badge-${act.action.toLowerCase()}`}>
                                                    {act.action === "Uploaded" ? "↑ " : act.action === "Downloaded" ? "↓ " : act.action === "Shared" ? "🔗 " : "× "}
                                                    {act.action}
                                                </span>
                                            </td>
                                            <td className="td-asset-name">{act.assetName}</td>
                                            <td><span className="type-badge">{act.fileType}</span></td>
                                            <td className="text-muted">{act.dateTimeFormatted}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="5" className="text-center text-muted py-4">No recent activity found.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Storage Usage Report */}
                <div className="bottom-panel-card storage-panel">
                    <div className="panel-header border-bottom">
                        <h3>Storage Usage Report</h3>
                        <Link to="/settings" className="panel-header-link">View Details</Link>
                    </div>
                    <div className="panel-body storage-flex">
                        <div className="storage-donut-flex-container">
                            <div className="doughnut-chart-wrapper size-reduced">
                                <Doughnut key={JSON.stringify(data.storageUsage.storageByType)} data={storageChartData} options={storageChartOptions} />
                                <div className="doughnut-center-label">
                                    <span className="count-label size-sm">{data.storageUsage.usedStorageGB} GB</span>
                                    <span className="text-label">Used</span>
                                </div>
                            </div>
                            <ul className="doughnut-legend scrollable-legend">
                                {data.storageUsage.storageByType.map((s, idx) => (
                                    <li key={s.type}>
                                        <span className="legend-dot" style={{ backgroundColor: typeColors[idx] }} />
                                        <span className="legend-label">{s.type}</span>
                                        <span className="legend-value">{s.sizeGB} GB ({s.percentage}%)</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="storage-summary-stats">
                            <div className="storage-stat-item">
                                <span className="stat-label">Total Storage</span>
                                <span className="stat-val font-bold">{data.storageUsage.totalStorageGB} GB</span>
                            </div>
                            <div className="storage-stat-item">
                                <span className="stat-label">Usage Percentage</span>
                                <span className="stat-val font-bold text-teal">{data.storageUsage.usagePercentage}%</span>
                            </div>
                        </div>
                    </div>
                </div>

            </div>

        </div>
    );
};

export default Reports;
