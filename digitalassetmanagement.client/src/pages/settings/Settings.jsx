import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import {
    FaCog,
    FaUser,
    FaShieldAlt,
    FaBell,
    FaHdd,
    FaShareAlt,
    FaEnvelope,
    FaPalette,
    FaPuzzlePiece,
    FaHistory,
    FaListAlt,
    FaSlidersH,
    FaSave,
    FaUndo,
    FaMoon,
    FaEye,
    FaClock,
    FaLock,
    FaCloudUploadAlt,
    FaFileAlt
} from "react-icons/fa";

import {
    getAllSettings,
    createSetting,
    updateSetting
} from "../../api/settingApi";
import "./Settings.css";

const Settings = () => {
    const [dbSettings, setDbSettings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [activeTab, setActiveTab] = useState("general");

    const [formData, setFormData] = useState({
        applicationName: "Digital Asset Management System",
        applicationLanguage: "English",
        defaultTimezone: "(GMT+05:30) Chennai, Kolkata, Mumbai, New Delhi",
        dateFormat: "DD MMM YYYY (16 Jul 2026)",
        timeFormat: "12 Hour (02:30 PM)",
        itemsPerPage: "10",
        enableDarkMode: false,
        showHiddenFiles: true,
        enableVersionHistory: true,
        maxFileSize: "100 MB",
        allowedFileTypes: "Images, Documents, PDFs, Videos",
        virusScan: true,
        sessionTimeout: "30 Minutes",
        rememberLogin: true
    });

    const tabs = [
        { id: "general", label: "General", icon: <FaCog /> },
        { id: "profile", label: "Profile", icon: <FaUser /> },
        { id: "security", label: "Security", icon: <FaShieldAlt /> },
        { id: "notifications", label: "Notifications", icon: <FaBell /> },
        { id: "storage", label: "Storage", icon: <FaHdd /> },
        { id: "sharing", label: "Sharing", icon: <FaShareAlt /> },
        { id: "email", label: "Email", icon: <FaEnvelope /> },
        { id: "appearance", label: "Appearance", icon: <FaPalette /> },
        { id: "integration", label: "Integration", icon: <FaPuzzlePiece /> },
        { id: "backup", label: "Backup & Restore", icon: <FaHistory /> },
        { id: "activity", label: "Activity Logs", icon: <FaListAlt /> },
        { id: "advanced", label: "Advanced", icon: <FaSlidersH /> }
    ];

    const keyMap = {
        applicationName: "application_name",
        applicationLanguage: "application_language",
        defaultTimezone: "default_timezone",
        dateFormat: "date_format",
        timeFormat: "time_format",
        itemsPerPage: "items_per_page",
        enableDarkMode: "enable_dark_mode",
        showHiddenFiles: "show_hidden_files",
        enableVersionHistory: "enable_version_history",
        maxFileSize: "max_file_size",
        allowedFileTypes: "allowed_file_types",
        virusScan: "virus_scan",
        sessionTimeout: "session_timeout",
        rememberLogin: "remember_login"
    };

    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        setLoading(true);
        try {
            const response = await getAllSettings();
            const list = Array.isArray(response) ? response : (response.data || []);
            setDbSettings(list);

            const newFormData = { ...formData };
            Object.keys(keyMap).forEach(stateKey => {
                const dbKey = keyMap[stateKey];
                const dbItem = list.find(item => item.settingKey === dbKey);
                if (dbItem) {
                    let val = dbItem.settingValue;
                    if (val === "true") val = true;
                    else if (val === "false") val = false;
                    newFormData[stateKey] = val;
                }
            });
            setFormData(newFormData);
        } catch (err) {
            console.error(err);
            toast.error("Failed to load settings from database.");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value
        }));
    };

    const handleSaveChanges = async (e) => {
        if (e) e.preventDefault();
        setSubmitting(true);
        try {
            const promises = Object.keys(keyMap).map(async (stateKey) => {
                const dbKey = keyMap[stateKey];
                const stateVal = formData[stateKey];
                const strValue = typeof stateVal === "boolean" ? (stateVal ? "true" : "false") : String(stateVal);

                const dbItem = dbSettings.find(item => item.settingKey === dbKey);
                const payload = {
                    settingKey: dbKey,
                    settingValue: strValue,
                    description: `System setting for ${dbKey}`
                };

                if (dbItem) {
                    const id = dbItem.id || dbItem.settingId;
                    return updateSetting(id, payload);
                } else {
                    return createSetting(payload);
                }
            });

            await Promise.all(promises);
            toast.success("Settings saved successfully.");
            loadSettings();
        } catch (err) {
            console.error(err);
            toast.error("Failed to save settings.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleResetAll = async () => {
        const result = await Swal.fire({
            title: "Reset All Settings?",
            text: "This will restore all configurations to their original system defaults.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#dc2626",
            cancelButtonColor: "#6c757d",
            confirmButtonText: "Yes, reset all"
        });

        if (!result.isConfirmed) return;

        setSubmitting(true);
        try {
            const defaults = {
                applicationName: "Digital Asset Management System",
                applicationLanguage: "English",
                defaultTimezone: "(GMT+05:30) Chennai, Kolkata, Mumbai, New Delhi",
                dateFormat: "DD MMM YYYY (16 Jul 2026)",
                timeFormat: "12 Hour (02:30 PM)",
                itemsPerPage: "10",
                enableDarkMode: false,
                showHiddenFiles: true,
                enableVersionHistory: true,
                maxFileSize: "100 MB",
                allowedFileTypes: "Images, Documents, PDFs, Videos",
                virusScan: true,
                sessionTimeout: "30 Minutes",
                rememberLogin: true
            };

            const promises = Object.keys(keyMap).map(async (stateKey) => {
                const dbKey = keyMap[stateKey];
                const stateVal = defaults[stateKey];
                const strValue = typeof stateVal === "boolean" ? (stateVal ? "true" : "false") : String(stateVal);

                const dbItem = dbSettings.find(item => item.settingKey === dbKey);
                const payload = {
                    settingKey: dbKey,
                    settingValue: strValue,
                    description: `System setting for ${dbKey}`
                };

                if (dbItem) {
                    const id = dbItem.id || dbItem.settingId;
                    return updateSetting(id, payload);
                } else {
                    return createSetting(payload);
                }
            });

            await Promise.all(promises);
            toast.success("Settings reset to defaults successfully.");
            loadSettings();
        } catch (err) {
            console.error(err);
            toast.error("Failed to reset settings.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleManageTypes = () => {
        Swal.fire({
            title: "Allowed File Types",
            text: "Allowed file formats: Images (jpg, png, svg, webp), Documents (docx, xlsx, pptx), PDFs, Videos (mp4, mkv, avi)",
            icon: "info",
            confirmButtonColor: "#16a34a"
        });
    };

    return (
        <div className="settings-page">
            <div className="settings-header">
                <div>
                    <h1>Settings</h1>
                    <p>Manage your application preferences and system configurations.</p>
                </div>
            </div>

            {loading ? (
                <div className="loading-state">Loading configurations...</div>
            ) : (
                <div className="settings-container">
                    {/* Left tabs sidebar */}
                    <div className="settings-tabs-sidebar">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                className={`settings-tab-btn ${activeTab === tab.id ? "active" : ""}`}
                                onClick={() => setActiveTab(tab.id)}
                            >
                                <span className="settings-tab-btn-icon">{tab.icon}</span>
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* Right content area */}
                    <div className="settings-content-area">
                        {activeTab === "general" ? (
                            <>
                                {/* General Settings Card */}
                                <div className="settings-card-section">
                                    <div className="settings-card-header">
                                        <h2>General Settings</h2>
                                        <button
                                            type="button"
                                            className="settings-save-btn"
                                            onClick={handleSaveChanges}
                                            disabled={submitting}
                                        >
                                            <FaSave /> {submitting ? "Saving..." : "Save Changes"}
                                        </button>
                                    </div>

                                    <div className="settings-inputs-grid">
                                        <div className="settings-input-group">
                                            <label>Application Name</label>
                                            <input
                                                type="text"
                                                name="applicationName"
                                                value={formData.applicationName}
                                                onChange={handleChange}
                                                className="settings-text-input"
                                            />
                                        </div>

                                        <div className="settings-input-group">
                                            <label>Date Format</label>
                                            <select
                                                name="dateFormat"
                                                value={formData.dateFormat}
                                                onChange={handleChange}
                                                className="settings-select-input"
                                            >
                                                <option value="DD MMM YYYY (16 Jul 2026)">DD MMM YYYY (16 Jul 2026)</option>
                                                <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                                                <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                                            </select>
                                        </div>

                                        <div className="settings-input-group">
                                            <label>Application Language</label>
                                            <select
                                                name="applicationLanguage"
                                                value={formData.applicationLanguage}
                                                onChange={handleChange}
                                                className="settings-select-input"
                                            >
                                                <option value="English">English</option>
                                                <option value="Spanish">Spanish</option>
                                                <option value="French">French</option>
                                                <option value="German">German</option>
                                            </select>
                                        </div>

                                        <div className="settings-input-group">
                                            <label>Time Format</label>
                                            <select
                                                name="timeFormat"
                                                value={formData.timeFormat}
                                                onChange={handleChange}
                                                className="settings-select-input"
                                            >
                                                <option value="12 Hour (02:30 PM)">12 Hour (02:30 PM)</option>
                                                <option value="24 Hour (14:30)">24 Hour (14:30)</option>
                                            </select>
                                        </div>

                                        <div className="settings-input-group" style={{ gridColumn: "span 1" }}>
                                            <label>Default Time Zone</label>
                                            <select
                                                name="defaultTimezone"
                                                value={formData.defaultTimezone}
                                                onChange={handleChange}
                                                className="settings-select-input"
                                            >
                                                <option value="(GMT+05:30) Chennai, Kolkata, Mumbai, New Delhi">(GMT+05:30) Chennai, Kolkata, Mumbai, New Delhi</option>
                                                <option value="(GMT+00:00) London, Lisbon, GMT">(GMT+00:00) London, Lisbon, GMT</option>
                                                <option value="(GMT-08:00) Pacific Time (US & Canada)">(GMT-08:00) Pacific Time (US & Canada)</option>
                                            </select>
                                        </div>

                                        <div className="settings-input-group">
                                            <label>Items Per Page</label>
                                            <select
                                                name="itemsPerPage"
                                                value={formData.itemsPerPage}
                                                onChange={handleChange}
                                                className="settings-select-input"
                                            >
                                                <option value="10">10</option>
                                                <option value="25">25</option>
                                                <option value="50">50</option>
                                                <option value="100">100</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                {/* System Preferences Card */}
                                <div className="settings-card-section">
                                    <div className="settings-card-header">
                                        <h2>System Preferences</h2>
                                    </div>

                                    <div className="settings-preference-row">
                                        <div className="settings-pref-info">
                                            <div className="settings-pref-icon-circle purple">
                                                <FaMoon />
                                            </div>
                                            <div className="settings-pref-text-block">
                                                <span className="settings-pref-title">Enable Dark Mode</span>
                                                <span className="settings-pref-desc">Switch between light and dark theme</span>
                                            </div>
                                        </div>
                                        <label className="settings-switch">
                                            <input
                                                type="checkbox"
                                                name="enableDarkMode"
                                                checked={formData.enableDarkMode}
                                                onChange={handleChange}
                                            />
                                            <span className="settings-slider"></span>
                                        </label>
                                    </div>

                                    <div className="settings-preference-row">
                                        <div className="settings-pref-info">
                                            <div className="settings-pref-icon-circle blue">
                                                <FaEye />
                                            </div>
                                            <div className="settings-pref-text-block">
                                                <span className="settings-pref-title">Show Hidden Files</span>
                                                <span className="settings-pref-desc">Display hidden files and folders in listings</span>
                                            </div>
                                        </div>
                                        <label className="settings-switch">
                                            <input
                                                type="checkbox"
                                                name="showHiddenFiles"
                                                checked={formData.showHiddenFiles}
                                                onChange={handleChange}
                                            />
                                            <span className="settings-slider"></span>
                                        </label>
                                    </div>

                                    <div className="settings-preference-row">
                                        <div className="settings-pref-info">
                                            <div className="settings-pref-icon-circle green">
                                                <FaHistory />
                                            </div>
                                            <div className="settings-pref-text-block">
                                                <span className="settings-pref-title">Enable Version History</span>
                                                <span className="settings-pref-desc">Keep track of file versions and changes</span>
                                            </div>
                                        </div>
                                        <label className="settings-switch">
                                            <input
                                                type="checkbox"
                                                name="enableVersionHistory"
                                                checked={formData.enableVersionHistory}
                                                onChange={handleChange}
                                            />
                                            <span className="settings-slider"></span>
                                        </label>
                                    </div>
                                </div>

                                {/* File Upload Settings Card */}
                                <div className="settings-card-section">
                                    <div className="settings-card-header">
                                        <h2>File Upload Settings</h2>
                                    </div>

                                    <div className="settings-preference-row">
                                        <div className="settings-pref-info">
                                            <div className="settings-pref-icon-circle purple">
                                                <FaCloudUploadAlt />
                                            </div>
                                            <div className="settings-pref-text-block">
                                                <span className="settings-pref-title">Maximum File Size</span>
                                                <span className="settings-pref-desc">Set the maximum file size for uploads</span>
                                            </div>
                                        </div>
                                        <select
                                            name="maxFileSize"
                                            value={formData.maxFileSize}
                                            onChange={handleChange}
                                            className="settings-select-input"
                                            style={{ width: "120px" }}
                                        >
                                            <option value="10 MB">10 MB</option>
                                            <option value="50 MB">50 MB</option>
                                            <option value="100 MB">100 MB</option>
                                            <option value="500 MB">500 MB</option>
                                            <option value="1 GB">1 GB</option>
                                        </select>
                                    </div>

                                    <div className="settings-preference-row">
                                        <div className="settings-pref-info">
                                            <div className="settings-pref-icon-circle orange">
                                                <FaFileAlt />
                                            </div>
                                            <div className="settings-pref-text-block">
                                                <span className="settings-pref-title">Allowed File Types</span>
                                                <span className="settings-pref-desc">Choose which file types are allowed</span>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            className="settings-manage-types-btn"
                                            onClick={handleManageTypes}
                                        >
                                            Manage Types
                                        </button>
                                    </div>

                                    <div className="settings-preference-row">
                                        <div className="settings-pref-info">
                                            <div className="settings-pref-icon-circle green">
                                                <FaShieldAlt />
                                            </div>
                                            <div className="settings-pref-text-block">
                                                <span className="settings-pref-title">Virus Scan</span>
                                                <span className="settings-pref-desc">Scan files for viruses before uploading</span>
                                            </div>
                                        </div>
                                        <label className="settings-switch">
                                            <input
                                                type="checkbox"
                                                name="virusScan"
                                                checked={formData.virusScan}
                                                onChange={handleChange}
                                            />
                                            <span className="settings-slider"></span>
                                        </label>
                                    </div>
                                </div>

                                {/* Session Settings Card */}
                                <div className="settings-card-section">
                                    <div className="settings-card-header">
                                        <h2>Session Settings</h2>
                                    </div>

                                    <div className="settings-preference-row">
                                        <div className="settings-pref-info">
                                            <div className="settings-pref-icon-circle purple">
                                                <FaClock />
                                            </div>
                                            <div className="settings-pref-text-block">
                                                <span className="settings-pref-title">Session Timeout</span>
                                                <span className="settings-pref-desc">Automatically log out after inactivity</span>
                                            </div>
                                        </div>
                                        <select
                                            name="sessionTimeout"
                                            value={formData.sessionTimeout}
                                            onChange={handleChange}
                                            className="settings-select-input"
                                            style={{ width: "130px" }}
                                        >
                                            <option value="15 Minutes">15 Minutes</option>
                                            <option value="30 Minutes">30 Minutes</option>
                                            <option value="1 Hour">1 Hour</option>
                                            <option value="4 Hours">4 Hours</option>
                                        </select>
                                    </div>

                                    <div className="settings-preference-row">
                                        <div className="settings-pref-info">
                                            <div className="settings-pref-icon-circle orange">
                                                <FaLock />
                                            </div>
                                            <div className="settings-pref-text-block">
                                                <span className="settings-pref-title">Remember Login</span>
                                                <span className="settings-pref-desc">Remember me on this device</span>
                                            </div>
                                        </div>
                                        <label className="settings-switch">
                                            <input
                                                type="checkbox"
                                                name="rememberLogin"
                                                checked={formData.rememberLogin}
                                                onChange={handleChange}
                                            />
                                            <span className="settings-slider"></span>
                                        </label>
                                    </div>
                                </div>

                                {/* Danger Zone Card */}
                                <div className="settings-danger-card">
                                    <div>
                                        <h3 className="settings-danger-title">Reset All Settings</h3>
                                        <p className="settings-danger-desc">This will reset all settings to their default values</p>
                                    </div>
                                    <button
                                        type="button"
                                        className="settings-danger-btn"
                                        onClick={handleResetAll}
                                        disabled={submitting}
                                    >
                                        <FaUndo /> Reset Settings
                                    </button>
                                </div>
                            </>
                        ) : (
                            /* Placeholder for other tabs */
                            <div className="settings-card-section" style={{ textAlign: "center", padding: "60px 20px" }}>
                                <div style={{ fontSize: "3rem", color: "#94a3b8", marginBottom: "16px" }}>⚙️</div>
                                <h2>{tabs.find(t => t.id === activeTab)?.label} Settings</h2>
                                <p style={{ color: "#64748b", maxWidth: "400px", margin: "10px auto 0" }}>
                                    This configuration section is currently utilizing the system default parameters. Adjustments are restricted in the preview environment.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Settings;
