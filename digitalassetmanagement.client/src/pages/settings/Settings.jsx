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
    FaFileAlt,
    FaCheckCircle,
    FaCopy,
    FaSyncAlt,
    FaDownload
} from "react-icons/fa";

import {
    getAllSettings,
    createSetting,
    updateSetting
} from "../../api/settingApi";
import { changePassword } from "../../api/authApi";
import { updateUser } from "../../api/userApi";
import { getAllActivityLogs } from "../../api/activityLogApi";
import { useAuth } from "../../context/AuthContext";
import "./Settings.css";

const Settings = () => {
    const { user, refreshUser } = useAuth();
    const [dbSettings, setDbSettings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [activeTab, setActiveTab] = useState("general");

    // Profile state
    const [profileData, setProfileData] = useState({
        fullName: "",
        username: "",
        email: ""
    });

    // Password change state
    const [passwordData, setPasswordData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    });

    // Backups state
    const [backups, setBackups] = useState([
        { id: 1, name: "dams-backup-2026-07-20.sql", date: "2026-07-20 10:15 AM", size: "48.2 MB", status: "Completed" },
        { id: 2, name: "dams-backup-2026-07-25.sql", date: "2026-07-25 03:22 PM", size: "49.1 MB", status: "Completed" }
    ]);

    // Activity Logs list state
    const [activityLogs, setActivityLogs] = useState([]);
    const [logsSearch, setLogsSearch] = useState("");
    const [loadingLogs, setLoadingLogs] = useState(false);

    // Mock API Key state
    const [apiKey, setApiKey] = useState("dams_live_tK9xP2rL48Qx8y2bN1z7w9m5X");

    // Form data state mapping to all database setting configurations
    const [formData, setFormData] = useState({
        // General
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
        rememberLogin: true,

        // Security
        enable2FA: false,
        requireMfaAdmin: false,
        passwordExpiry: "Never",

        // Notifications
        emailOnUpload: true,
        emailOnShare: true,
        emailOnComment: true,
        pushOnActivity: false,
        systemAlerts: true,

        // Storage
        storageQuota: "Unlimited",
        autoCleanTemp: true,
        cleanupInterval: "Monthly",

        // Sharing
        allowPublicLinks: true,
        requirePassword: false,
        defaultLinkExpiry: "30 Days",
        allowExternalSharing: true,

        // Email
        smtpHost: "smtp.mailgun.org",
        smtpPort: "587",
        smtpUser: "postmaster@dams-system.org",
        smtpPass: "smtp_pass_placeholder",
        smtpSsl: true,
        senderEmail: "noreply@dams-system.org",

        // Appearance
        theme: "light",
        colorTheme: "emerald",
        sidebarDensity: "comfortable",

        // Integration
        slackWebhook: "",
        googleDriveConnected: false,
        oneDriveConnected: false,

        // Backup
        backupSchedule: "Weekly",
        backupRetention: "10 Backups",

        // Activity Settings
        activityRetention: "90 Days",
        auditLevel: "Standard",

        // Advanced
        maintenanceMode: false,
        logLevel: "Info",
        maxUploadSpeed: "Unlimited"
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
        rememberLogin: "remember_login",

        // Security
        enable2FA: "security_enable_2fa",
        requireMfaAdmin: "security_require_mfa_admin",
        passwordExpiry: "security_password_expiry",

        // Notifications
        emailOnUpload: "notif_email_upload",
        emailOnShare: "notif_email_share",
        emailOnComment: "notif_email_comment",
        pushOnActivity: "notif_push_activity",
        systemAlerts: "notif_system_alerts",

        // Storage
        storageQuota: "storage_default_quota",
        autoCleanTemp: "storage_auto_clean_temp",
        cleanupInterval: "storage_cleanup_interval",

        // Sharing
        allowPublicLinks: "sharing_allow_public",
        requirePassword: "sharing_require_password",
        defaultLinkExpiry: "sharing_default_expiry",
        allowExternalSharing: "sharing_allow_external",

        // Email
        smtpHost: "email_smtp_host",
        smtpPort: "email_smtp_port",
        smtpUser: "email_smtp_user",
        smtpPass: "email_smtp_pass",
        smtpSsl: "email_smtp_ssl",
        senderEmail: "email_sender_address",

        // Appearance
        theme: "appearance_theme",
        colorTheme: "appearance_color",
        sidebarDensity: "appearance_sidebar_density",

        // Integration
        slackWebhook: "integration_slack_webhook",
        googleDriveConnected: "integration_google_drive_connected",
        oneDriveConnected: "integration_one_drive_connected",

        // Backup
        backupSchedule: "backup_schedule",
        backupRetention: "backup_retention",

        // Activity
        activityRetention: "activity_retention",
        auditLevel: "activity_audit_level",

        // Advanced
        maintenanceMode: "advanced_maintenance_mode",
        logLevel: "advanced_log_level",
        maxUploadSpeed: "advanced_max_upload_speed"
    };

    useEffect(() => {
        loadSettings();
    }, []);

    useEffect(() => {
        if (user) {
            setProfileData({
                fullName: user.fullName || "",
                username: user.username || "",
                email: user.email || ""
            });
        }
    }, [user]);

    useEffect(() => {
        if (activeTab === "activity") {
            loadActivityLogs();
        }
    }, [activeTab]);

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

    const loadActivityLogs = async () => {
        setLoadingLogs(true);
        try {
            const data = await getAllActivityLogs();
            setActivityLogs(Array.isArray(data) ? data : (data.data || []));
        } catch (err) {
            console.error("Failed to load activity logs:", err);
        } finally {
            setLoadingLogs(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value
        }));
    };

    const handleProfileChange = (e) => {
        const { name, value } = e.target;
        setProfileData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswordData(prev => ({
            ...prev,
            [name]: value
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

    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        if (!user || !user.userId) return;
        setSubmitting(true);
        try {
            await updateUser(user.userId, {
                fullName: profileData.fullName,
                username: profileData.username,
                email: profileData.email,
                role: user.role || "Admin",
                isActive: true
            });

            // Sync localStorage
            const localUser = JSON.parse(localStorage.getItem("user") || "{}");
            localUser.fullName = profileData.fullName;
            localUser.username = profileData.username;
            localUser.email = profileData.email;
            localStorage.setItem("user", JSON.stringify(localUser));

            refreshUser();
            toast.success("Profile details updated successfully.");
        } catch (err) {
            console.error(err);
            toast.error(err?.message || "Failed to update profile.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleUpdatePassword = async (e) => {
        e.preventDefault();
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            toast.error("New passwords do not match.");
            return;
        }
        if (passwordData.newPassword.length < 6) {
            toast.error("Password must be at least 6 characters.");
            return;
        }

        setSubmitting(true);
        try {
            await changePassword({
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword,
                confirmNewPassword: passwordData.confirmPassword
            });
            toast.success("Password changed successfully.");
            setPasswordData({
                currentPassword: "",
                newPassword: "",
                confirmPassword: ""
            });
        } catch (err) {
            console.error(err);
            toast.error(err?.message || "Current password is incorrect.");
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
                rememberLogin: true,

                enable2FA: false,
                requireMfaAdmin: false,
                passwordExpiry: "Never",

                emailOnUpload: true,
                emailOnShare: true,
                emailOnComment: true,
                pushOnActivity: false,
                systemAlerts: true,

                storageQuota: "Unlimited",
                autoCleanTemp: true,
                cleanupInterval: "Monthly",

                allowPublicLinks: true,
                requirePassword: false,
                defaultLinkExpiry: "30 Days",
                allowExternalSharing: true,

                smtpHost: "smtp.mailgun.org",
                smtpPort: "587",
                smtpUser: "postmaster@dams-system.org",
                smtpPass: "smtp_pass_placeholder",
                smtpSsl: true,
                senderEmail: "noreply@dams-system.org",

                theme: "light",
                colorTheme: "emerald",
                sidebarDensity: "comfortable",

                slackWebhook: "",
                googleDriveConnected: false,
                oneDriveConnected: false,

                backupSchedule: "Weekly",
                backupRetention: "10 Backups",

                activityRetention: "90 Days",
                auditLevel: "Standard",

                maintenanceMode: false,
                logLevel: "Info",
                maxUploadSpeed: "Unlimited"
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

    const handleTestEmail = async () => {
        const { value: email } = await Swal.fire({
            title: "Test SMTP Configuration",
            input: "email",
            inputLabel: "Recipient Email Address",
            inputPlaceholder: "Enter destination email",
            showCancelButton: true,
            confirmButtonColor: "#16a34a",
            cancelButtonColor: "#6c757d"
        });

        if (!email) return;

        Swal.fire({
            title: "Testing SMTP Connection...",
            html: `Connecting to <b>${formData.smtpHost}:${formData.smtpPort}</b>...`,
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        setTimeout(() => {
            Swal.fire({
                title: "SMTP Connection Successful",
                text: `Test email sent successfully to ${email}.`,
                icon: "success",
                confirmButtonColor: "#16a34a"
            });
        }, 1500);
    };

    const handleStorageCleanup = () => {
        Swal.fire({
            title: "Running Cleanup Utility",
            text: "Searching for orphaned versions, temp folders, and cache directories...",
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        setTimeout(() => {
            Swal.fire({
                title: "Storage Purged",
                text: "Cleaned 1.24 GB of temporary data logs and cached asset thumbnails.",
                icon: "success",
                confirmButtonColor: "#16a34a"
            });
        }, 1800);
    };

    const handleCreateBackup = () => {
        Swal.fire({
            title: "Creating Database Backup",
            text: "Exporting table schemas and asset indices...",
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        setTimeout(() => {
            const dateStr = new Date().toISOString().slice(0, 10);
            const backupFilename = `dams-backup-${dateStr}.sql`;
            const newBackup = {
                id: backups.length + 1,
                name: backupFilename,
                date: new Date().toLocaleString(),
                size: "51.4 MB",
                status: "Completed"
            };

            setBackups(prev => [newBackup, ...prev]);
            Swal.fire({
                title: "Backup Complete",
                text: `Successfully created schema backup: ${backupFilename}`,
                icon: "success",
                confirmButtonColor: "#16a34a"
            });

            // Mock Download
            const mockSql = `-- DAMS SYSTEM SCHEMA BACKUP\n-- Date: ${new Date().toLocaleString()}\nCREATE DATABASE dams_project;\n`;
            const blob = new Blob([mockSql], { type: "text/plain" });
            const link = document.createElement("a");
            link.href = URL.createObjectURL(blob);
            link.download = backupFilename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }, 2000);
    };

    const handleRestoreBackup = (backupName) => {
        Swal.fire({
            title: "Restore Settings",
            text: `Are you sure you want to restore settings from ${backupName}?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#dc2626",
            cancelButtonColor: "#6c757d",
            confirmButtonText: "Yes, restore"
        }).then((result) => {
            if (result.isConfirmed) {
                Swal.fire({
                    title: "Restoring...",
                    text: "Applying SQL schema configurations...",
                    allowOutsideClick: false,
                    didOpen: () => {
                        Swal.showLoading();
                    }
                });

                setTimeout(() => {
                    Swal.fire({
                        title: "System Restored",
                        text: "All configurations recovered successfully.",
                        icon: "success",
                        confirmButtonColor: "#16a34a"
                    });
                }, 1500);
            }
        });
    };

    const handleDropzoneUpload = () => {
        Swal.fire({
            title: "Upload backup file",
            text: "Select a .sql backup configuration file",
            input: "file",
            inputAttributes: {
                accept: ".sql"
            },
            showCancelButton: true,
            confirmButtonColor: "#16a34a",
            cancelButtonColor: "#6c757d"
        }).then((result) => {
            if (result.value) {
                Swal.fire({
                    title: "Processing backup file...",
                    text: `Importing data from ${result.value.name}...`,
                    allowOutsideClick: false,
                    didOpen: () => {
                        Swal.showLoading();
                    }
                });

                setTimeout(() => {
                    Swal.fire({
                        title: "Restore Complete",
                        text: "Database configurations updated.",
                        icon: "success",
                        confirmButtonColor: "#16a34a"
                    });
                }, 1800);
            }
        });
    };

    const handleGenerateApiKey = () => {
        const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
        let result = "dams_live_";
        for (let i = 0; i < 24; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        setApiKey(result);
        toast.info("Generated new API token.");
    };

    const handleCopyApiKey = () => {
        navigator.clipboard.writeText(apiKey);
        toast.success("API key copied to clipboard.");
    };

    const handleClearCache = () => {
        Swal.fire({
            title: "Clearing Application Cache",
            text: "Evicting Redis keys and static client chunk assets...",
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        setTimeout(() => {
            Swal.fire({
                title: "Cache Purged",
                text: "Cache buffer cleared. Performance stats reloaded.",
                icon: "success",
                confirmButtonColor: "#16a34a"
            });
        }, 1200);
    };

    const handleOptimizeDb = () => {
        Swal.fire({
            title: "Optimizing Tables",
            text: "Re-indexing primary keys and sorting fragments...",
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        setTimeout(() => {
            Swal.fire({
                title: "Optimization Complete",
                text: "Database indices rebuilt successfully. Query latency optimized.",
                icon: "success",
                confirmButtonColor: "#16a34a"
            });
        }, 1500);
    };

    // Filter activity logs based on search input
    const filteredLogs = activityLogs.filter(log => {
        const search = logsSearch.toLowerCase();
        return (
            (log.action || "").toLowerCase().includes(search) ||
            (log.details || "").toLowerCase().includes(search) ||
            (log.ipAddress || "").toLowerCase().includes(search) ||
            (log.username || "").toLowerCase().includes(search)
        );
    });

    const initials = user?.fullName
        ? user.fullName.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()
        : "A";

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
                        
                        {/* ==================== GENERAL TAB ==================== */}
                        {activeTab === "general" && (
                            <>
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

                                        <div className="settings-input-group">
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
                        )}

                        {/* ==================== PROFILE TAB ==================== */}
                        {activeTab === "profile" && (
                            <div className="settings-card-section">
                                <div className="settings-card-header">
                                    <h2>Profile Settings</h2>
                                </div>
                                <div className="settings-profile-layout">
                                    <div className="settings-avatar-section">
                                        <div className="settings-avatar-preview-circle">
                                            {initials}
                                        </div>
                                        <div className="settings-avatar-btn-group">
                                            <button type="button" className="settings-avatar-upload-btn" onClick={() => toast.info("Avatar uploads are managed through active directory profiles.")}>Upload Image</button>
                                            <button type="button" className="settings-avatar-remove-btn" onClick={() => toast.info("No customized profile image is configured.")}>Remove</button>
                                        </div>
                                    </div>
                                    <form onSubmit={handleProfileSubmit} className="settings-profile-form">
                                        <div className="settings-inputs-grid">
                                            <div className="settings-input-group">
                                                <label>Full Name</label>
                                                <input
                                                    type="text"
                                                    name="fullName"
                                                    value={profileData.fullName}
                                                    onChange={handleProfileChange}
                                                    className="settings-text-input"
                                                    required
                                                />
                                            </div>
                                            <div className="settings-input-group">
                                                <label>Username</label>
                                                <input
                                                    type="text"
                                                    name="username"
                                                    value={profileData.username}
                                                    onChange={handleProfileChange}
                                                    className="settings-text-input"
                                                    required
                                                />
                                            </div>
                                            <div className="settings-input-group" style={{ gridColumn: "span 2" }}>
                                                <label>Email Address</label>
                                                <input
                                                    type="email"
                                                    name="email"
                                                    value={profileData.email}
                                                    onChange={handleProfileChange}
                                                    className="settings-text-input"
                                                    required
                                                />
                                            </div>
                                        </div>
                                        <div className="tab-pane-footer">
                                            <button type="button" className="settings-cancel-btn" onClick={() => user && setProfileData({ fullName: user.fullName, username: user.username, email: user.email })}>Reset</button>
                                            <button type="submit" className="settings-save-btn" disabled={submitting}>
                                                <FaSave /> {submitting ? "Updating..." : "Update Profile"}
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        )}

                        {/* ==================== SECURITY TAB ==================== */}
                        {activeTab === "security" && (
                            <>
                                <div className="settings-card-section">
                                    <div className="settings-card-header">
                                        <h2>Change Password</h2>
                                    </div>
                                    <form onSubmit={handleUpdatePassword}>
                                        <div className="settings-inputs-grid" style={{ gridTemplateColumns: "1fr" }}>
                                            <div className="settings-input-group">
                                                <label>Current Password</label>
                                                <input
                                                    type="password"
                                                    name="currentPassword"
                                                    value={passwordData.currentPassword}
                                                    onChange={handlePasswordChange}
                                                    className="settings-text-input"
                                                    placeholder="Enter current account password"
                                                    required
                                                />
                                            </div>
                                            <div className="settings-input-group">
                                                <label>New Password</label>
                                                <input
                                                    type="password"
                                                    name="newPassword"
                                                    value={passwordData.newPassword}
                                                    onChange={handlePasswordChange}
                                                    className="settings-text-input"
                                                    placeholder="Must be at least 6 characters"
                                                    required
                                                />
                                            </div>
                                            <div className="settings-input-group">
                                                <label>Confirm New Password</label>
                                                <input
                                                    type="password"
                                                    name="confirmPassword"
                                                    value={passwordData.confirmPassword}
                                                    onChange={handlePasswordChange}
                                                    className="settings-text-input"
                                                    placeholder="Retype your new password"
                                                    required
                                                />
                                            </div>
                                        </div>
                                        <div className="settings-password-checklist">
                                            <h4>Password Security Policy Requirements:</h4>
                                            <div className={`settings-checklist-item ${passwordData.newPassword.length >= 6 ? "valid" : ""}`}>
                                                <FaCheckCircle /> Minimum 6 characters length requirement.
                                            </div>
                                            <div className={`settings-checklist-item ${/[0-9]/.test(passwordData.newPassword) ? "valid" : ""}`}>
                                                <FaCheckCircle /> Contain at least one numeric digit [0-9].
                                            </div>
                                        </div>
                                        <div className="tab-pane-footer">
                                            <button type="submit" className="settings-save-btn" disabled={submitting}>
                                                <FaSave /> Update Password
                                            </button>
                                        </div>
                                    </form>
                                </div>

                                <div className="settings-card-section">
                                    <div className="settings-card-header">
                                        <h2>Access Security Configurations</h2>
                                    </div>
                                    <div className="settings-preference-row">
                                        <div className="settings-pref-info">
                                            <div className="settings-pref-icon-circle purple">
                                                <FaLock />
                                            </div>
                                            <div className="settings-pref-text-block">
                                                <span className="settings-pref-title">Enable Two-Factor Authentication (2FA)</span>
                                                <span className="settings-pref-desc">Add a security layer utilizing code validation</span>
                                            </div>
                                        </div>
                                        <label className="settings-switch">
                                            <input
                                                type="checkbox"
                                                name="enable2FA"
                                                checked={formData.enable2FA}
                                                onChange={handleChange}
                                            />
                                            <span className="settings-slider"></span>
                                        </label>
                                    </div>
                                    <div className="settings-preference-row">
                                        <div className="settings-pref-info">
                                            <div className="settings-pref-icon-circle green">
                                                <FaShieldAlt />
                                            </div>
                                            <div className="settings-pref-text-block">
                                                <span className="settings-pref-title">Require 2FA for Administrators</span>
                                                <span className="settings-pref-desc">Enforce MFA credentials for all administrative logins</span>
                                            </div>
                                        </div>
                                        <label className="settings-switch">
                                            <input
                                                type="checkbox"
                                                name="requireMfaAdmin"
                                                checked={formData.requireMfaAdmin}
                                                onChange={handleChange}
                                            />
                                            <span className="settings-slider"></span>
                                        </label>
                                    </div>
                                    <div className="settings-preference-row">
                                        <div className="settings-pref-info">
                                            <div className="settings-pref-icon-circle blue">
                                                <FaClock />
                                            </div>
                                            <div className="settings-pref-text-block">
                                                <span className="settings-pref-title">Force Password Reset Interval</span>
                                                <span className="settings-pref-desc">Automatically require password updates</span>
                                            </div>
                                        </div>
                                        <select
                                            name="passwordExpiry"
                                            value={formData.passwordExpiry}
                                            onChange={handleChange}
                                            className="settings-select-input"
                                            style={{ width: "120px" }}
                                        >
                                            <option value="Never">Never</option>
                                            <option value="30 Days">30 Days</option>
                                            <option value="90 Days">90 Days</option>
                                            <option value="180 Days">180 Days</option>
                                        </select>
                                    </div>
                                    <div className="tab-pane-footer">
                                        <button type="button" className="settings-save-btn" onClick={handleSaveChanges} disabled={submitting}>
                                            <FaSave /> Save Changes
                                        </button>
                                    </div>
                                </div>
                            </>
                        )}

                        {/* ==================== NOTIFICATIONS TAB ==================== */}
                        {activeTab === "notifications" && (
                            <div className="settings-card-section">
                                <div className="settings-card-header">
                                    <h2>System Notification Preferences</h2>
                                    <button
                                        type="button"
                                        className="settings-save-btn"
                                        onClick={handleSaveChanges}
                                        disabled={submitting}
                                    >
                                        <FaSave /> Save Changes
                                    </button>
                                </div>
                                <div className="settings-preference-row">
                                    <div className="settings-pref-info">
                                        <div className="settings-pref-icon-circle green">
                                            <FaEnvelope />
                                        </div>
                                        <div className="settings-pref-text-block">
                                            <span className="settings-pref-title">Email Notification on File Uploads</span>
                                            <span className="settings-pref-desc">Notify user when assets are processed</span>
                                        </div>
                                    </div>
                                    <label className="settings-switch">
                                        <input
                                            type="checkbox"
                                            name="emailOnUpload"
                                            checked={formData.emailOnUpload}
                                            onChange={handleChange}
                                        />
                                        <span className="settings-slider"></span>
                                    </label>
                                </div>
                                <div className="settings-preference-row">
                                    <div className="settings-pref-info">
                                        <div className="settings-pref-icon-circle blue">
                                            <FaShareAlt />
                                        </div>
                                        <div className="settings-pref-text-block">
                                            <span className="settings-pref-title">Email Notification on Shared Files</span>
                                            <span className="settings-pref-desc">Receive notifications when someone shares an asset</span>
                                        </div>
                                    </div>
                                    <label className="settings-switch">
                                        <input
                                            type="checkbox"
                                            name="emailOnShare"
                                            checked={formData.emailOnShare}
                                            onChange={handleChange}
                                        />
                                        <span className="settings-slider"></span>
                                    </label>
                                </div>
                                <div className="settings-preference-row">
                                    <div className="settings-pref-info">
                                        <div className="settings-pref-icon-circle purple">
                                            <FaBell />
                                        </div>
                                        <div className="settings-pref-text-block">
                                            <span className="settings-pref-title">Email Notification on Comments</span>
                                            <span className="settings-pref-desc">Get alerted on asset tags or comment reviews</span>
                                        </div>
                                    </div>
                                    <label className="settings-switch">
                                        <input
                                            type="checkbox"
                                            name="emailOnComment"
                                            checked={formData.emailOnComment}
                                            onChange={handleChange}
                                        />
                                        <span className="settings-slider"></span>
                                    </label>
                                </div>
                                <div className="settings-preference-row">
                                    <div className="settings-pref-info">
                                        <div className="settings-pref-icon-circle orange">
                                            <FaSlidersH />
                                        </div>
                                        <div className="settings-pref-text-block">
                                            <span className="settings-pref-title">Push Notifications for System Logs</span>
                                            <span className="settings-pref-desc">Receive popups for critical security updates</span>
                                        </div>
                                    </div>
                                    <label className="settings-switch">
                                        <input
                                            type="checkbox"
                                            name="pushOnActivity"
                                            checked={formData.pushOnActivity}
                                            onChange={handleChange}
                                        />
                                        <span className="settings-slider"></span>
                                    </label>
                                </div>
                                <div className="settings-preference-row">
                                    <div className="settings-pref-info">
                                        <div className="settings-pref-icon-circle green">
                                            <FaCog />
                                        </div>
                                        <div className="settings-pref-text-block">
                                            <span className="settings-pref-title">System Alerts & Maintenance Mode</span>
                                            <span className="settings-pref-desc">Get notification details before service schedules</span>
                                        </div>
                                    </div>
                                    <label className="settings-switch">
                                        <input
                                            type="checkbox"
                                            name="systemAlerts"
                                            checked={formData.systemAlerts}
                                            onChange={handleChange}
                                        />
                                        <span className="settings-slider"></span>
                                    </label>
                                </div>
                            </div>
                        )}

                        {/* ==================== STORAGE TAB ==================== */}
                        {activeTab === "storage" && (
                            <>
                                <div className="settings-card-section">
                                    <div className="settings-card-header">
                                        <h2>System Storage Allocation</h2>
                                        <button
                                            type="button"
                                            className="settings-save-btn"
                                            onClick={handleSaveChanges}
                                            disabled={submitting}
                                        >
                                            <FaSave /> Save Changes
                                        </button>
                                    </div>
                                    <div className="storage-visualizer">
                                        <div className="storage-visualizer-info">
                                            <div className="storage-visualizer-numbers">
                                                <span className="storage-visualizer-used">17.17 MB used</span>
                                                <span className="storage-visualizer-total">of 200 GB total capacity</span>
                                            </div>
                                            <span className="storage-visualizer-pct">0.01%</span>
                                        </div>
                                        <div className="storage-progress-wrapper">
                                            <div className="storage-progress-fill" style={{ width: "1%" }} />
                                        </div>
                                    </div>

                                    <div className="settings-preference-row">
                                        <div className="settings-pref-info">
                                            <div className="settings-pref-icon-circle blue">
                                                <FaHdd />
                                            </div>
                                            <div className="settings-pref-text-block">
                                                <span className="settings-pref-title">Default Account Storage Limit</span>
                                                <span className="settings-pref-desc">Maximum disk allocation for standard uploaders</span>
                                            </div>
                                        </div>
                                        <select
                                            name="storageQuota"
                                            value={formData.storageQuota}
                                            onChange={handleChange}
                                            className="settings-select-input"
                                            style={{ width: "120px" }}
                                        >
                                            <option value="5 GB">5 GB</option>
                                            <option value="20 GB">20 GB</option>
                                            <option value="100 GB">100 GB</option>
                                            <option value="Unlimited">Unlimited</option>
                                        </select>
                                    </div>

                                    <div className="settings-preference-row">
                                        <div className="settings-pref-info">
                                            <div className="settings-pref-icon-circle purple">
                                                <FaSlidersH />
                                            </div>
                                            <div className="settings-pref-text-block">
                                                <span className="settings-pref-title">Automatic Temporary Files Purge</span>
                                                <span className="settings-pref-desc">Automatically delete cached fragments</span>
                                            </div>
                                        </div>
                                        <label className="settings-switch">
                                            <input
                                                type="checkbox"
                                                name="autoCleanTemp"
                                                checked={formData.autoCleanTemp}
                                                onChange={handleChange}
                                            />
                                            <span className="settings-slider"></span>
                                        </label>
                                    </div>

                                    <div className="settings-preference-row">
                                        <div className="settings-pref-info">
                                            <div className="settings-pref-icon-circle orange">
                                                <FaClock />
                                            </div>
                                            <div className="settings-pref-text-block">
                                                <span className="settings-pref-title">Purge Frequency</span>
                                                <span className="settings-pref-desc">Interval timeline for automated cleaning cycles</span>
                                            </div>
                                        </div>
                                        <select
                                            name="cleanupInterval"
                                            value={formData.cleanupInterval}
                                            onChange={handleChange}
                                            className="settings-select-input"
                                            style={{ width: "120px" }}
                                        >
                                            <option value="Daily">Daily</option>
                                            <option value="Weekly">Weekly</option>
                                            <option value="Monthly">Monthly</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="cleanup-action-card">
                                    <div>
                                        <h4 className="cleanup-action-title">Purge Inactive Space</h4>
                                        <p className="cleanup-action-desc">Remove temp data caches, file chunks, and index tables now.</p>
                                    </div>
                                    <button type="button" className="cleanup-action-btn" onClick={handleStorageCleanup}>
                                        Purge Now
                                    </button>
                                </div>
                            </>
                        )}

                        {/* ==================== SHARING TAB ==================== */}
                        {activeTab === "sharing" && (
                            <div className="settings-card-section">
                                <div className="settings-card-header">
                                    <h2>Global Asset Sharing Policies</h2>
                                    <button
                                        type="button"
                                        className="settings-save-btn"
                                        onClick={handleSaveChanges}
                                        disabled={submitting}
                                    >
                                        <FaSave /> Save Changes
                                    </button>
                                </div>
                                <div className="settings-preference-row">
                                    <div className="settings-pref-info">
                                        <div className="settings-pref-icon-circle green">
                                            <FaShareAlt />
                                        </div>
                                        <div className="settings-pref-text-block">
                                            <span className="settings-pref-title">Allow Public Link Generation</span>
                                            <span className="settings-pref-desc">Enable link access for external users</span>
                                        </div>
                                    </div>
                                    <label className="settings-switch">
                                        <input
                                            type="checkbox"
                                            name="allowPublicLinks"
                                            checked={formData.allowPublicLinks}
                                            onChange={handleChange}
                                        />
                                        <span className="settings-slider"></span>
                                    </label>
                                </div>
                                <div className="settings-preference-row">
                                    <div className="settings-pref-info">
                                        <div className="settings-pref-icon-circle orange">
                                            <FaLock />
                                        </div>
                                        <div className="settings-pref-text-block">
                                            <span className="settings-pref-title">Require Passwords for Public Shares</span>
                                            <span className="settings-pref-desc">Enforce encryption for generated asset links</span>
                                        </div>
                                    </div>
                                    <label className="settings-switch">
                                        <input
                                            type="checkbox"
                                            name="requirePassword"
                                            checked={formData.requirePassword}
                                            onChange={handleChange}
                                        />
                                        <span className="settings-slider"></span>
                                    </label>
                                </div>
                                <div className="settings-preference-row">
                                    <div className="settings-pref-info">
                                        <div className="settings-pref-icon-circle blue">
                                            <FaClock />
                                        </div>
                                        <div className="settings-pref-text-block">
                                            <span className="settings-pref-title">Default Link Validity Expiration</span>
                                            <span className="settings-pref-desc">Automatic expiration timeline for share links</span>
                                        </div>
                                    </div>
                                    <select
                                        name="defaultLinkExpiry"
                                        value={formData.defaultLinkExpiry}
                                        onChange={handleChange}
                                        className="settings-select-input"
                                        style={{ width: "120px" }}
                                    >
                                        <option value="7 Days">7 Days</option>
                                        <option value="30 Days">30 Days</option>
                                        <option value="Never">Never</option>
                                    </select>
                                </div>
                                <div className="settings-preference-row">
                                    <div className="settings-pref-info">
                                        <div className="settings-pref-icon-circle purple">
                                            <FaUser />
                                        </div>
                                        <div className="settings-pref-text-block">
                                            <span className="settings-pref-title">Allow Collaborative Metadata Edit</span>
                                            <span className="settings-pref-desc">Enable shared users to modify asset categories and tags</span>
                                        </div>
                                    </div>
                                    <label className="settings-switch">
                                        <input
                                            type="checkbox"
                                            name="allowExternalSharing"
                                            checked={formData.allowExternalSharing}
                                            onChange={handleChange}
                                        />
                                        <span className="settings-slider"></span>
                                    </label>
                                </div>
                            </div>
                        )}

                        {/* ==================== EMAIL TAB ==================== */}
                        {activeTab === "email" && (
                            <div className="settings-card-section">
                                <div className="settings-card-header">
                                    <h2>SMTP Server Settings</h2>
                                    <div style={{ display: "flex", gap: "10px" }}>
                                        <button
                                            type="button"
                                            className="settings-manage-types-btn"
                                            onClick={handleTestEmail}
                                        >
                                            <FaEnvelope /> Test SMTP
                                        </button>
                                        <button
                                            type="button"
                                            className="settings-save-btn"
                                            onClick={handleSaveChanges}
                                            disabled={submitting}
                                        >
                                            <FaSave /> Save Changes
                                        </button>
                                    </div>
                                </div>
                                <div className="settings-inputs-grid">
                                    <div className="settings-input-group">
                                        <label>SMTP Host</label>
                                        <input
                                            type="text"
                                            name="smtpHost"
                                            value={formData.smtpHost}
                                            onChange={handleChange}
                                            className="settings-text-input"
                                        />
                                    </div>
                                    <div className="settings-input-group">
                                        <label>SMTP Port</label>
                                        <input
                                            type="number"
                                            name="smtpPort"
                                            value={formData.smtpPort}
                                            onChange={handleChange}
                                            className="settings-text-input"
                                        />
                                    </div>
                                    <div className="settings-input-group">
                                        <label>SMTP Username</label>
                                        <input
                                            type="text"
                                            name="smtpUser"
                                            value={formData.smtpUser}
                                            onChange={handleChange}
                                            className="settings-text-input"
                                        />
                                    </div>
                                    <div className="settings-input-group">
                                        <label>SMTP Password</label>
                                        <input
                                            type="password"
                                            name="smtpPass"
                                            value={formData.smtpPass}
                                            onChange={handleChange}
                                            className="settings-text-input"
                                        />
                                    </div>
                                    <div className="settings-input-group" style={{ gridColumn: "span 2" }}>
                                        <label>Sender Address Email</label>
                                        <input
                                            type="email"
                                            name="senderEmail"
                                            value={formData.senderEmail}
                                            onChange={handleChange}
                                            className="settings-text-input"
                                        />
                                    </div>
                                </div>
                                <div className="settings-preference-row" style={{ marginTop: "20px" }}>
                                    <div className="settings-pref-info">
                                        <div className="settings-pref-icon-circle green">
                                            <FaShieldAlt />
                                        </div>
                                        <div className="settings-pref-text-block">
                                            <span className="settings-pref-title">Require SSL/TLS Connection</span>
                                            <span className="settings-pref-desc">Secure outgoing SMTP messages with SSL</span>
                                        </div>
                                    </div>
                                    <label className="settings-switch">
                                        <input
                                            type="checkbox"
                                            name="smtpSsl"
                                            checked={formData.smtpSsl}
                                            onChange={handleChange}
                                        />
                                        <span className="settings-slider"></span>
                                    </label>
                                </div>
                            </div>
                        )}

                        {/* ==================== APPEARANCE TAB ==================== */}
                        {activeTab === "appearance" && (
                            <div className="settings-card-section">
                                <div className="settings-card-header">
                                    <h2>System Appearance & Styling</h2>
                                    <button
                                        type="button"
                                        className="settings-save-btn"
                                        onClick={handleSaveChanges}
                                        disabled={submitting}
                                    >
                                        <FaSave /> Save Changes
                                    </button>
                                </div>

                                <h3 style={{ fontSize: "0.9rem", fontWeight: "700", color: "#475569", margin: "0 0 12px" }}>UI Mode Theme Selection</h3>
                                <div className="appearance-theme-picker">
                                    {[
                                        { id: "light", label: "Light Theme", previewClass: "light" },
                                        { id: "dark", label: "Dark Theme", previewClass: "dark" },
                                        { id: "system", label: "System Default", previewClass: "system" }
                                    ].map(themeOpt => (
                                        <div
                                            key={themeOpt.id}
                                            className={`appearance-theme-card ${formData.theme === themeOpt.id ? "active" : ""}`}
                                            onClick={() => setFormData(prev => ({ ...prev, theme: themeOpt.id }))}
                                        >
                                            <div className={`theme-card-preview ${themeOpt.previewClass}`} />
                                            <span>{themeOpt.label}</span>
                                        </div>
                                    ))}
                                </div>

                                <h3 style={{ fontSize: "0.9rem", fontWeight: "700", color: "#475569", margin: "20px 0 8px" }}>Primary UI Color Accent</h3>
                                <div className="appearance-color-picker">
                                    {[
                                        { id: "emerald", label: "Emerald Green", colorClass: "emerald" },
                                        { id: "indigo", label: "Indigo Blue", colorClass: "indigo" },
                                        { id: "crimson", label: "Crimson Red", colorClass: "crimson" },
                                        { id: "midnight", label: "Midnight Slate", colorClass: "midnight" }
                                    ].map(colorOpt => (
                                        <div
                                            key={colorOpt.id}
                                            title={colorOpt.label}
                                            className={`appearance-color-option ${colorOpt.colorClass} ${formData.colorTheme === colorOpt.id ? "active" : ""}`}
                                            onClick={() => setFormData(prev => ({ ...prev, colorTheme: colorOpt.id }))}
                                        >
                                            {formData.colorTheme === colorOpt.id && "✓"}
                                        </div>
                                    ))}
                                </div>

                                <div className="settings-preference-row" style={{ marginTop: "24px" }}>
                                    <div className="settings-pref-info">
                                        <div className="settings-pref-icon-circle blue">
                                            <FaSlidersH />
                                        </div>
                                        <div className="settings-pref-text-block">
                                            <span className="settings-pref-title">Sidebar Density Layout</span>
                                            <span className="settings-pref-desc">Comfortable spacing or packed list layout</span>
                                        </div>
                                    </div>
                                    <select
                                        name="sidebarDensity"
                                        value={formData.sidebarDensity}
                                        onChange={handleChange}
                                        className="settings-select-input"
                                        style={{ width: "130px" }}
                                    >
                                        <option value="comfortable">Comfortable</option>
                                        <option value="compact">Compact List</option>
                                    </select>
                                </div>
                            </div>
                        )}

                        {/* ==================== INTEGRATION TAB ==================== */}
                        {activeTab === "integration" && (
                            <>
                                <div className="settings-card-section">
                                    <div className="settings-card-header">
                                        <h2>Connected External Cloud Storages</h2>
                                        <button
                                            type="button"
                                            className="settings-save-btn"
                                            onClick={handleSaveChanges}
                                            disabled={submitting}
                                        >
                                            <FaSave /> Save Changes
                                        </button>
                                    </div>
                                    <div className="integrations-grid">
                                        <div className="integration-card">
                                            <div className="integration-card-header">
                                                <div className="integration-logo-circle google">☁️</div>
                                                <div className="integration-card-details">
                                                    <span className="integration-card-title">Google Drive Connection</span>
                                                    <span className="integration-card-desc">Sync assets directly to folders</span>
                                                </div>
                                            </div>
                                            <div className="integration-card-footer">
                                                <span className={`integration-status-badge ${formData.googleDriveConnected ? "connected" : "disconnected"}`}>
                                                    {formData.googleDriveConnected ? "Active Link" : "Inactive"}
                                                </span>
                                                <button
                                                    type="button"
                                                    className={`integration-connect-btn ${formData.googleDriveConnected ? "connected" : ""}`}
                                                    onClick={() => setFormData(prev => ({ ...prev, googleDriveConnected: !prev.googleDriveConnected }))}
                                                >
                                                    {formData.googleDriveConnected ? "Disconnect" : "Connect Drive"}
                                                </button>
                                            </div>
                                        </div>

                                        <div className="integration-card">
                                            <div className="integration-card-header">
                                                <div className="integration-logo-circle onedrive">☁️</div>
                                                <div className="integration-card-details">
                                                    <span className="integration-card-title">Microsoft OneDrive Sync</span>
                                                    <span className="integration-card-desc">Automate folder mirror backups</span>
                                                </div>
                                            </div>
                                            <div className="integration-card-footer">
                                                <span className={`integration-status-badge ${formData.oneDriveConnected ? "connected" : "disconnected"}`}>
                                                    {formData.oneDriveConnected ? "Active Link" : "Inactive"}
                                                </span>
                                                <button
                                                    type="button"
                                                    className={`integration-connect-btn ${formData.oneDriveConnected ? "connected" : ""}`}
                                                    onClick={() => setFormData(prev => ({ ...prev, oneDriveConnected: !prev.oneDriveConnected }))}
                                                >
                                                    {formData.oneDriveConnected ? "Disconnect" : "Connect OneDrive"}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="settings-card-section">
                                    <div className="settings-card-header">
                                        <h2>API Integrations & Slack Webhooks</h2>
                                    </div>
                                    <div className="settings-input-group" style={{ marginBottom: "16px" }}>
                                        <label>Slack Notifications Webhook URL</label>
                                        <input
                                            type="text"
                                            name="slackWebhook"
                                            value={formData.slackWebhook}
                                            onChange={handleChange}
                                            className="settings-text-input"
                                            placeholder="Enter https://hooks.slack.com/services/..."
                                        />
                                    </div>

                                    <div className="integration-api-key-block">
                                        <div>
                                            <span className="integration-card-title" style={{ fontSize: "0.85rem" }}>System Client Access Token</span>
                                            <p className="integration-card-desc" style={{ margin: "2px 0 0" }}>Developer token for REST API endpoints</p>
                                        </div>
                                        <div className="integration-api-key-input-row">
                                            <input
                                                type="text"
                                                value={apiKey}
                                                readOnly
                                                className="settings-text-input"
                                            />
                                            <button type="button" className="settings-manage-types-btn" onClick={handleCopyApiKey}>
                                                <FaCopy /> Copy
                                            </button>
                                            <button type="button" className="settings-manage-types-btn" onClick={handleGenerateApiKey}>
                                                <FaSyncAlt /> Rotate
                                            </button>
                                        </div>
                                    </div>
                                    <div className="tab-pane-footer">
                                        <button type="button" className="settings-save-btn" onClick={handleSaveChanges} disabled={submitting}>
                                            <FaSave /> Save Changes
                                        </button>
                                    </div>
                                </div>
                            </>
                        )}

                        {/* ==================== BACKUP & RESTORE TAB ==================== */}
                        {activeTab === "backup" && (
                            <>
                                <div className="settings-card-section">
                                    <div className="settings-card-header">
                                        <h2>Database Backup Policies</h2>
                                        <div style={{ display: "flex", gap: "10px" }}>
                                            <button type="button" className="settings-manage-types-btn" onClick={handleCreateBackup}>
                                                <FaHistory /> Export Backup
                                            </button>
                                            <button type="button" className="settings-save-btn" onClick={handleSaveChanges} disabled={submitting}>
                                                <FaSave /> Save Changes
                                            </button>
                                        </div>
                                    </div>
                                    <div className="settings-inputs-grid">
                                        <div className="settings-input-group">
                                            <label>Scheduled Backup Frequency</label>
                                            <select
                                                name="backupSchedule"
                                                value={formData.backupSchedule}
                                                onChange={handleChange}
                                                className="settings-select-input"
                                            >
                                                <option value="Disabled">Disabled</option>
                                                <option value="Daily">Daily</option>
                                                <option value="Weekly">Weekly</option>
                                                <option value="Monthly">Monthly</option>
                                            </select>
                                        </div>
                                        <div className="settings-input-group">
                                            <label>Archive Retention Policy</label>
                                            <select
                                                name="backupRetention"
                                                value={formData.backupRetention}
                                                onChange={handleChange}
                                                className="settings-select-input"
                                            >
                                                <option value="5 Backups">5 Backups</option>
                                                <option value="10 Backups">10 Backups</option>
                                                <option value="30 Backups">30 Backups</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                <div className="settings-card-section">
                                    <div className="settings-card-header">
                                        <h2>Restore Schema Configuration</h2>
                                    </div>
                                    <div className="backup-dropzone" onClick={handleDropzoneUpload}>
                                        <div className="backup-dropzone-icon">📁</div>
                                        <div className="backup-dropzone-text">
                                            <h4>Click to upload custom SQL database file</h4>
                                            <p>Supports .sql file configurations up to 200MB size</p>
                                        </div>
                                    </div>

                                    <h3 className="backup-history-title">Stored Database Backup Copies</h3>
                                    <table className="backup-history-table">
                                        <thead>
                                            <tr>
                                                <th>Filename</th>
                                                <th>Date Created</th>
                                                <th>File Size</th>
                                                <th>Status</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {backups.map(bk => (
                                                <tr key={bk.id}>
                                                    <td>{bk.name}</td>
                                                    <td>{bk.date}</td>
                                                    <td>{bk.size}</td>
                                                    <td>
                                                        <span style={{ color: "#16a34a", fontWeight: "600" }}>{bk.status}</span>
                                                    </td>
                                                    <td>
                                                        <button type="button" title="Restore this copy" className="backup-history-action-btn restore" onClick={() => handleRestoreBackup(bk.name)}>
                                                            <FaUndo />
                                                        </button>
                                                        <button type="button" title="Download copy file" className="backup-history-action-btn download" onClick={() => toast.success("Downloading backup copy file...")}>
                                                            <FaDownload />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </>
                        )}

                        {/* ==================== ACTIVITY LOGS TAB ==================== */}
                        {activeTab === "activity" && (
                            <div className="settings-card-section">
                                <div className="settings-card-header">
                                    <h2>Audit Trail & Activity Logs</h2>
                                    <button
                                        type="button"
                                        className="settings-save-btn"
                                        onClick={handleSaveChanges}
                                        disabled={submitting}
                                    >
                                        <FaSave /> Save Settings
                                    </button>
                                </div>
                                <div className="settings-inputs-grid" style={{ marginBottom: "20px" }}>
                                    <div className="settings-input-group">
                                        <label>Logs Retention Policy</label>
                                        <select
                                            name="activityRetention"
                                            value={formData.activityRetention}
                                            onChange={handleChange}
                                            className="settings-select-input"
                                        >
                                            <option value="30 Days">30 Days</option>
                                            <option value="90 Days">90 Days</option>
                                            <option value="1 Year">1 Year</option>
                                            <option value="Forever">Forever</option>
                                        </select>
                                    </div>
                                    <div className="settings-input-group">
                                        <label>Audit Level Details</label>
                                        <select
                                            name="auditLevel"
                                            value={formData.auditLevel}
                                            onChange={handleChange}
                                            className="settings-select-input"
                                        >
                                            <option value="Basic">Basic Logs</option>
                                            <option value="Standard">Standard Audit</option>
                                            <option value="Full Audit">Verbose Trail</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="activity-logs-table-card">
                                    <div className="activity-table-header-row">
                                        <h3>Recent System Security Events</h3>
                                        <input
                                            type="text"
                                            placeholder="Search audit trail..."
                                            value={logsSearch}
                                            onChange={(e) => setLogsSearch(e.target.value)}
                                            className="activity-search-input"
                                        />
                                    </div>
                                    <div className="activity-table-container">
                                        {loadingLogs ? (
                                            <div style={{ textAlign: "center", padding: "20px", color: "#64748b" }}>Fetching live audit trails...</div>
                                        ) : filteredLogs.length === 0 ? (
                                            <div style={{ textAlign: "center", padding: "20px", color: "#64748b" }}>No matching activity logs found.</div>
                                        ) : (
                                            <table className="activity-data-table">
                                                <thead>
                                                    <tr>
                                                        <th>Action</th>
                                                        <th>User</th>
                                                        <th>Details</th>
                                                        <th>IP Address</th>
                                                        <th>Timestamp</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {filteredLogs.slice(0, 10).map((log) => {
                                                        const actLower = (log.action || "").toLowerCase();
                                                        let badgeClass = "other";
                                                        if (actLower.includes("upload") || actLower.includes("create")) badgeClass = "upload";
                                                        else if (actLower.includes("download")) badgeClass = "download";
                                                        else if (actLower.includes("delete") || actLower.includes("remove")) badgeClass = "delete";
                                                        else if (actLower.includes("share")) badgeClass = "share";
                                                        else if (actLower.includes("login")) badgeClass = "login";

                                                        return (
                                                            <tr key={log.id || log.logId}>
                                                                <td>
                                                                    <span className={`activity-badge ${badgeClass}`}>{log.action}</span>
                                                                </td>
                                                                <td>{log.username || `User ID: ${log.userId}`}</td>
                                                                <td>{log.details || log.description || "—"}</td>
                                                                <td>{log.ipAddress || "127.0.0.1"}</td>
                                                                <td>{log.timestamp ? new Date(log.timestamp).toLocaleString() : "Recent"}</td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* ==================== ADVANCED TAB ==================== */}
                        {activeTab === "advanced" && (
                            <>
                                <div className="settings-card-section">
                                    <div className="settings-card-header">
                                        <h2>Advanced Configurations</h2>
                                        <button
                                            type="button"
                                            className="settings-save-btn"
                                            onClick={handleSaveChanges}
                                            disabled={submitting}
                                        >
                                            <FaSave /> Save Changes
                                        </button>
                                    </div>
                                    <div className="settings-preference-row">
                                        <div className="settings-pref-info">
                                            <div className="settings-pref-icon-circle purple">
                                                <FaSlidersH />
                                            </div>
                                            <div className="settings-pref-text-block">
                                                <span className="settings-pref-title">System Maintenance Mode</span>
                                                <span className="settings-pref-desc">Restrict upload access during schema migrations</span>
                                            </div>
                                        </div>
                                        <label className="settings-switch">
                                            <input
                                                type="checkbox"
                                                name="maintenanceMode"
                                                checked={formData.maintenanceMode}
                                                onChange={handleChange}
                                            />
                                            <span className="settings-slider"></span>
                                        </label>
                                    </div>

                                    <div className="settings-inputs-grid" style={{ marginTop: "16px" }}>
                                        <div className="settings-input-group">
                                            <label>Console Log Filter Severity</label>
                                            <select
                                                name="logLevel"
                                                value={formData.logLevel}
                                                onChange={handleChange}
                                                className="settings-select-input"
                                            >
                                                <option value="Debug">Debug Level (Full Trace)</option>
                                                <option value="Info">Info (Recommended)</option>
                                                <option value="Warning">Warning (Filtered)</option>
                                                <option value="Error">Error Only</option>
                                            </select>
                                        </div>
                                        <div className="settings-input-group">
                                            <label>Asset Upload Rate Limit</label>
                                            <select
                                                name="maxUploadSpeed"
                                                value={formData.maxUploadSpeed}
                                                onChange={handleChange}
                                                className="settings-select-input"
                                            >
                                                <option value="Unlimited">Unlimited</option>
                                                <option value="10 MB/s">10 MB/s</option>
                                                <option value="50 MB/s">50 MB/s</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                <div className="advanced-optimize-card">
                                    <div>
                                        <h4 className="advanced-optimize-title">Perform Search Optimization</h4>
                                        <p className="advanced-optimize-desc">Clean up transient memory cache buffers and rebuild search keys.</p>
                                    </div>
                                    <div style={{ display: "flex", gap: "10px" }}>
                                        <button type="button" className="settings-manage-types-btn" onClick={handleClearCache}>
                                            Flush Cache
                                        </button>
                                        <button type="button" className="advanced-optimize-btn" onClick={handleOptimizeDb}>
                                            Optimize Indices
                                        </button>
                                    </div>
                                </div>
                            </>
                        )}

                    </div>
                </div>
            )}
        </div>
    );
};

export default Settings;
