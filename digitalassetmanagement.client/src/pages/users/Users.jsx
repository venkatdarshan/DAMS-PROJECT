import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import {
    FaUsers,
    FaShieldAlt,
    FaUserCheck,
    FaUserTimes,
    FaSearch,
    FaFilter,
    FaEllipsisV,
    FaChevronLeft,
    FaChevronRight,
    FaPlus,
    FaEdit,
    FaTrash,
    FaToggleOn,
    FaSpinner
} from "react-icons/fa";
import {
    getAllUsers,
    getUserStats,
    createUser,
    updateUser,
    deleteUser,
    getRoles,
    resetUserPassword
} from "../../api/userApi";
import "./Users.css";

const Users = () => {
    // State lists and stats
    const [users, setUsers] = useState([]);
    const [stats, setStats] = useState({
        totalUsers: 0,
        rolesCount: 0,
        activeUsers: 0,
        inactiveUsers: 0
    });
    const [roles, setRoles] = useState(["Admin", "Editor", "Viewer", "Manager", "Uploader"]);
    const [loading, setLoading] = useState(true);

    // Filters and pagination state
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("All Roles");
    const [statusFilter, setStatusFilter] = useState("All Status");
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 7;

    // Modals visibility
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);

    // Form inputs state
    const [formData, setFormData] = useState({
        fullName: "",
        username: "",
        email: "",
        password: "",
        role: "Viewer",
        isActive: true
    });

    // Dropdown popup control for rows
    const [activeRowMenu, setActiveRowMenu] = useState(null);

    useEffect(() => {
        loadData();
    }, [search, roleFilter, statusFilter]);

    const loadData = async () => {
        setLoading(true);
        try {
            // Map All Status to boolean value for backend
            let isActiveParam = null;
            if (statusFilter === "Active") isActiveParam = true;
            if (statusFilter === "Inactive") isActiveParam = false;

            const usersRes = await getAllUsers({
                search: search || null,
                role: roleFilter === "All Roles" ? null : roleFilter,
                isActive: isActiveParam
            });
            
            const statsRes = await getUserStats();
            
            setUsers(usersRes.data || usersRes || []);
            setStats(statsRes.data || statsRes || {
                totalUsers: 0,
                rolesCount: 0,
                activeUsers: 0,
                inactiveUsers: 0
            });
            setCurrentPage(1);
        } catch (err) {
            console.error(err);
            toast.error("Failed to load user management details.");
        } finally {
            setLoading(false);
        }
    };

    // Load available roles from database on mount
    useEffect(() => {
        const loadRoles = async () => {
            try {
                const response = await getRoles();
                const rolesList = response.data || response || [];
                if (rolesList.length > 0) {
                    setRoles(rolesList);
                }
            } catch (err) {
                console.error("Could not fetch roles from backend: ", err);
            }
        };
        loadRoles();
    }, []);

    // Form helper
    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value
        }));
    };

    // Form Openers
    const openAddUser = () => {
        setFormData({
            fullName: "",
            username: "",
            email: "",
            password: "",
            role: roles[0] || "Viewer",
            isActive: true
        });
        setShowAddModal(true);
    };

    const openEditUser = (user) => {
        setSelectedUser(user);
        setFormData({
            fullName: user.fullName || "",
            username: user.username || "",
            email: user.email || "",
            password: "", // do not populate password for edits
            role: user.role || "Viewer",
            isActive: user.isActive
        });
        setShowEditModal(true);
        setActiveRowMenu(null);
    };

    // Actions
    const handleAddUserSubmit = async (e) => {
        e.preventDefault();
        if (!formData.fullName.trim() || !formData.email.trim() || !formData.username.trim() || !formData.password.trim()) {
            toast.error("All fields are required.");
            return;
        }
        try {
            await createUser(formData);
            toast.success("User created successfully.");
            setShowAddModal(false);
            loadData();
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || "Failed to create user.");
        }
    };

    const handleEditUserSubmit = async (e) => {
        e.preventDefault();
        if (!formData.fullName.trim() || !formData.email.trim() || !formData.username.trim()) {
            toast.error("Please fill in all required fields.");
            return;
        }
        try {
            await updateUser(selectedUser.userId, {
                fullName: formData.fullName,
                username: formData.username,
                email: formData.email,
                role: formData.role,
                isActive: formData.isActive
            });
            toast.success("User updated successfully.");
            setShowEditModal(false);
            loadData();
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || "Failed to update user.");
        }
    };

    const handleDeleteUser = async (id) => {
        setActiveRowMenu(null);
        const result = await Swal.fire({
            title: "Delete User?",
            text: "This user profile and associated settings will be permanently removed. This action cannot be undone.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#be123c",
            cancelButtonColor: "#6b7280",
            confirmButtonText: "Yes, delete user"
        });

        if (!result.isConfirmed) return;

        try {
            await deleteUser(id);
            toast.success("User deleted successfully.");
            loadData();
        } catch (err) {
            console.error(err);
            toast.error("Failed to delete user.");
        }
    };

    const handleResetPassword = async (userId, userFullName) => {
        setActiveRowMenu(null);
        const { value: newPassword } = await Swal.fire({
            title: `Reset Password for ${userFullName}`,
            input: 'password',
            inputLabel: 'New Password',
            inputPlaceholder: 'Enter new password',
            inputAttributes: {
                autocapitalize: 'off',
                autocorrect: 'off'
            },
            showCancelButton: true,
            confirmButtonColor: "#16a34a",
            cancelButtonColor: "#6c757d",
            confirmButtonText: "Reset",
            inputValidator: (value) => {
                if (!value) {
                    return 'You need to write a password!'
                }
                if (value.length < 6) {
                    return 'Password must be at least 6 characters long!'
                }
            }
        });

        if (newPassword) {
            try {
                await resetUserPassword(userId, newPassword);
                toast.success("Password reset successfully.");
            } catch (err) {
                console.error(err);
                toast.error(err.response?.data?.message || "Failed to reset password.");
            }
        }
    };

    const toggleUserStatus = async (user) => {
        setActiveRowMenu(null);
        try {
            await updateUser(user.userId, {
                fullName: user.fullName,
                username: user.username,
                email: user.email,
                role: user.role,
                isActive: !user.isActive
            });
            toast.success(`User status changed to ${!user.isActive ? "Active" : "Inactive"}`);
            loadData();
        } catch (err) {
            console.error(err);
            toast.error("Failed to change user status.");
        }
    };

    // Date formatting helper
    const formatLastLogin = (dateString) => {
        if (!dateString) return "Never logged in";
        const date = new Date(dateString);
        return date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
        });
    };

    // Initials helper
    const getInitials = (name) => {
        if (!name) return "U";
        return name
            .split(" ")
            .map((w) => w[0])
            .slice(0, 2)
            .join("")
            .toUpperCase();
    };

    // Role style mapping
    const getRoleBadgeStyle = (role) => {
        const styles = {
            Admin:    { bg: "#e2f9ec", color: "#15803d" }, // green-ish
            Editor:   { bg: "#dbeafe", color: "#1d4ed8" }, // blue
            Viewer:   { bg: "#f3e8ff", color: "#7e22ce" }, // purple
            Manager:  { bg: "#ccfbf1", color: "#0f766e" }, // teal
            Uploader: { bg: "#ffe4e6", color: "#be123c" }  // pink/rose
        };
        return styles[role] || { bg: "#f3f4f6", color: "#374151" };
    };

    // Pagination calculations
    const indexOfLastUser = currentPage * pageSize;
    const indexOfFirstUser = indexOfLastUser - pageSize;
    const currentUsers = users.slice(indexOfFirstUser, indexOfLastUser);
    const totalPages = Math.ceil(users.length / pageSize) || 1;

    return (
        <div className="users-page">
            {/* Header section matching mockup */}
            <div className="users-header-container">
                <div className="header-text-block">
                    <h1>Users</h1>
                    <p>Manage system users, roles and permissions</p>
                </div>
                <button className="add-user-btn" onClick={openAddUser}>
                    <FaPlus className="btn-icon" /> Add New User
                </button>
            </div>

            {/* Statistics Row */}
            <div className="stats-row">
                <div className="stat-card">
                    <div className="stat-icon-wrapper users-icon">
                        <FaUsers />
                    </div>
                    <div className="stat-info">
                        <h3>{stats.totalUsers}</h3>
                        <p>Total Users</p>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon-wrapper roles-icon">
                        <FaShieldAlt />
                    </div>
                    <div className="stat-info">
                        <h3>{stats.rolesCount}</h3>
                        <p>Roles</p>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon-wrapper active-icon">
                        <FaUserCheck />
                    </div>
                    <div className="stat-info">
                        <h3>{stats.activeUsers}</h3>
                        <p>Active Users</p>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon-wrapper inactive-icon">
                        <FaUserTimes />
                    </div>
                    <div className="stat-info">
                        <h3>{stats.inactiveUsers}</h3>
                        <p>Inactive Users</p>
                    </div>
                </div>
            </div>

            {/* Filters Bar */}
            <div className="filters-bar">
                <div className="search-box-wrapper">
                    <FaSearch className="search-icon" />
                    <input
                        type="text"
                        placeholder="Search users by name, email or role..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <div className="filters-group">
                    <select
                        value={roleFilter}
                        onChange={(e) => setRoleFilter(e.target.value)}
                        className="filter-select"
                    >
                        <option value="All Roles">All Roles</option>
                        {roles.map((r) => (
                            <option key={r} value={r}>{r}</option>
                        ))}
                    </select>

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="filter-select"
                    >
                        <option value="All Status">All Status</option>
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                    </select>

                    <button className="filters-btn" onClick={loadData}>
                        <FaFilter /> Filters
                    </button>
                </div>
            </div>

            {/* Users Table Card */}
            <div className="table-card">
                {loading ? (
                    <div className="table-loading-spinner">
                        <FaSpinner className="spinner-animation" />
                        <p>Loading users...</p>
                    </div>
                ) : currentUsers.length === 0 ? (
                    <div className="table-empty-state">
                        <span className="empty-state-icon">👥</span>
                        <h3>No users found</h3>
                        <p>No user accounts match your search filters.</p>
                    </div>
                ) : (
                    <div className="table-responsive-wrapper">
                        <table className="users-table">
                            <thead>
                                <tr>
                                    <th>User</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Status</th>
                                    <th>Last Login</th>
                                    <th className="actions-header">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {currentUsers.map((user) => {
                                    const roleStyle = getRoleBadgeStyle(user.role);
                                    return (
                                        <tr key={user.userId}>
                                            <td className="user-cell">
                                                <div className="user-avatar-circle">
                                                    {getInitials(user.fullName)}
                                                </div>
                                                <span className="user-name">{user.fullName}</span>
                                            </td>
                                            <td className="email-cell">{user.email}</td>
                                            <td className="role-cell">
                                                <span
                                                    className="role-pill"
                                                    style={{ background: roleStyle.bg, color: roleStyle.color }}
                                                >
                                                    {user.role}
                                                </span>
                                            </td>
                                            <td className="status-cell">
                                                <span className={`status-indicator ${user.isActive ? "active" : "inactive"}`}>
                                                    <span className="status-dot" />
                                                    {user.isActive ? "Active" : "Inactive"}
                                                </span>
                                            </td>
                                            <td className="login-cell">
                                                {formatLastLogin(user.lastLogin)}
                                            </td>
                                            <td className="actions-cell">
                                                <div className="row-action-menu-wrapper">
                                                    <button
                                                        className="action-dots-btn"
                                                        onClick={() => setActiveRowMenu(activeRowMenu === user.userId ? null : user.userId)}
                                                    >
                                                        <FaEllipsisV />
                                                    </button>
                                                    
                                                    {activeRowMenu === user.userId && (
                                                        <>
                                                            <div className="menu-backdrop-overlay" onClick={() => setActiveRowMenu(null)} />
                                                            <div className="row-menu-dropdown">
                                                                <button onClick={() => openEditUser(user)}>
                                                                    <FaEdit className="menu-icon" /> Edit Details
                                                                </button>
                                                                <button onClick={() => toggleUserStatus(user)}>
                                                                    <FaToggleOn className="menu-icon" /> Toggle Status
                                                                </button>
                                                                <button onClick={() => handleResetPassword(user.userId, user.fullName)}>
                                                                    <FaShieldAlt className="menu-icon" /> Reset Password
                                                                </button>
                                                                <button onClick={() => handleDeleteUser(user.userId)} className="delete-action">
                                                                    <FaTrash className="menu-icon" /> Delete User
                                                                </button>
                                                            </div>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Table Footer with Paginator */}
                {!loading && users.length > 0 && (
                    <div className="table-footer-pagination">
                        <span className="showing-entries-text">
                            Showing {indexOfFirstUser + 1} to {Math.min(indexOfLastUser, users.length)} of {users.length} users
                        </span>
                        
                        <div className="paginator-buttons-container">
                            <button
                                className="paginator-btn arrow-btn"
                                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                                disabled={currentPage === 1}
                            >
                                <FaChevronLeft />
                            </button>
                            
                            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                                <button
                                    key={page}
                                    className={`paginator-btn number-btn ${currentPage === page ? "active-page" : ""}`}
                                    onClick={() => setCurrentPage(page)}
                                >
                                    {page}
                                </button>
                            ))}
                            
                            <button
                                className="paginator-btn arrow-btn"
                                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                                disabled={currentPage === totalPages}
                            >
                                <FaChevronRight />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Add User Modal */}
            {showAddModal && (
                <div className="modal-backdrop">
                    <div className="modal-content-card">
                        <div className="modal-header">
                            <h2>Add New User</h2>
                            <button className="close-modal-btn" onClick={() => setShowAddModal(false)}>×</button>
                        </div>
                        <form onSubmit={handleAddUserSubmit}>
                            <div className="modal-form-body">
                                <div className="form-group">
                                    <label>Full Name</label>
                                    <input
                                        type="text"
                                        name="fullName"
                                        value={formData.fullName}
                                        onChange={handleInputChange}
                                        placeholder="e.g. Venkatdarshan R"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Username</label>
                                    <input
                                        type="text"
                                        name="username"
                                        value={formData.username}
                                        onChange={handleInputChange}
                                        placeholder="e.g. venkat"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Email Address</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        placeholder="e.g. venkat@gmail.com"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Password</label>
                                    <input
                                        type="password"
                                        name="password"
                                        value={formData.password}
                                        onChange={handleInputChange}
                                        placeholder="Min 6 characters"
                                        required
                                    />
                                </div>

                                <div className="form-row-double">
                                    <div className="form-group">
                                        <label>Role</label>
                                        <select
                                            name="role"
                                            value={formData.role}
                                            onChange={handleInputChange}
                                        >
                                            {roles.map((r) => (
                                                <option key={r} value={r}>{r}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="form-group checkbox-align">
                                        <label className="checkbox-label">
                                            <input
                                                type="checkbox"
                                                name="isActive"
                                                checked={formData.isActive}
                                                onChange={handleInputChange}
                                            />
                                            <span>Active Status</span>
                                        </label>
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="cancel-btn" onClick={() => setShowAddModal(false)}>Cancel</button>
                                <button type="submit" className="submit-btn">Add User</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit User Modal */}
            {showEditModal && (
                <div className="modal-backdrop">
                    <div className="modal-content-card">
                        <div className="modal-header">
                            <h2>Edit User</h2>
                            <button className="close-modal-btn" onClick={() => setShowEditModal(false)}>×</button>
                        </div>
                        <form onSubmit={handleEditUserSubmit}>
                            <div className="modal-form-body">
                                <div className="form-group">
                                    <label>Full Name</label>
                                    <input
                                        type="text"
                                        name="fullName"
                                        value={formData.fullName}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Username</label>
                                    <input
                                        type="text"
                                        name="username"
                                        value={formData.username}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Email Address</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>

                                <div className="form-row-double">
                                    <div className="form-group">
                                        <label>Role</label>
                                        <select
                                            name="role"
                                            value={formData.role}
                                            onChange={handleInputChange}
                                        >
                                            {roles.map((r) => (
                                                <option key={r} value={r}>{r}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="form-group checkbox-align">
                                        <label className="checkbox-label">
                                            <input
                                                type="checkbox"
                                                name="isActive"
                                                checked={formData.isActive}
                                                onChange={handleInputChange}
                                            />
                                            <span>Active Status</span>
                                        </label>
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="cancel-btn" onClick={() => setShowEditModal(false)}>Cancel</button>
                                <button type="submit" className="submit-btn">Save Changes</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Users;
