import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

// Auth
import Login          from "../pages/auth/Login";
import Register       from "../pages/auth/Register";
import ForgotPassword from "../pages/auth/ForgotPassword";
import ResetPassword  from "../pages/auth/ResetPassword";
import ChangePassword from "../pages/auth/ChangePassword";

// Layout & Guard
import MainLayout    from "../layout/MainLayout";
import ProtectedRoute from "../utils/ProtectedRoute";

// Dashboard
import Dashboard from "../pages/dashboard/Dashboard";

// Assets
import AssetList    from "../pages/assets/AssetList";
import AddAsset     from "../pages/assets/AddAsset";
import EditAsset    from "../pages/assets/EditAsset";
import AssetDetails from "../pages/assets/AssetDetails";

// Asset Versions
import VersionList    from "../pages/assetVersions/VersionList";
import UploadVersion  from "../pages/assetVersions/UploadVersion";

// Downloads
import DownloadHistory from "../pages/downloads/DownloadHistory";

// Categories
import Categories from "../pages/categories/Categories";

// Tags
import Tags from "../pages/tags/Tags";

// Folders
import Folders from "../pages/folders/Folders";

// Favorites
import Favorites from "../pages/favorites/Favorites";

// Archive
import Archive from "../pages/archive/Archive";

// Storage
import Storage from "../pages/storage/Storage";

// Shared
import SharedAssets from "../pages/shared/SharedAssets";

// Activity Logs
import ActivityLogs from "../pages/activityLogs/ActivityLogs";

// Notifications
import Notifications from "../pages/notifications/Notifications";

// Settings
import Settings from "../pages/settings/Settings";

// Users
import Users        from "../pages/users/Users";
import UserProfile  from "../pages/users/UserProfile";

// Reports
import Reports      from "../pages/reports/Reports";

// Search
import SearchResults from "../pages/search/SearchResults";

const AppRoutes = () => {
    return (
        <Routes>

            {/* Default redirect */}
            <Route path="/" element={<Navigate to="/login" replace />} />

            {/* Public — Auth */}
            <Route path="/login"           element={<Login />} />
            <Route path="/register"        element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password"  element={<ResetPassword />} />

            {/* Protected — require login */}
            <Route
                element={
                    <ProtectedRoute>
                        <MainLayout />
                    </ProtectedRoute>
                }
            >
                {/* Dashboard */}
                <Route path="/dashboard" element={<Dashboard />} />

                {/* Assets */}
                <Route path="/assets"              element={<AssetList />} />
                <Route path="/assets/search"       element={<SearchResults />} />
                <Route path="/assets/add"          element={<AddAsset />} />
                <Route path="/assets/edit/:id"     element={<EditAsset />} />
                <Route path="/assets/details/:id"  element={<AssetDetails />} />

                {/* Asset Versions */}
                <Route path="/assetversions/:assetId"        element={<VersionList />} />
                <Route path="/assetversions/upload/:assetId" element={<UploadVersion />} />

                {/* Downloads */}
                <Route path="/downloads/:assetId?" element={<DownloadHistory />} />

                {/* Categories */}
                <Route path="/categories" element={<Categories />} />

                {/* Tags */}
                <Route path="/tags" element={<Tags />} />

                {/* Folders */}
                <Route path="/folders" element={<Folders />} />

                {/* Favorites */}
                <Route path="/favorites" element={<Favorites />} />

                {/* Archive */}
                <Route path="/archives" element={<Archive />} />

                {/* Storage */}
                <Route path="/storage" element={<ProtectedRoute adminOnly={true}><Storage /></ProtectedRoute>} />

                {/* Shared */}
                <Route path="/shared" element={<SharedAssets />} />

                {/* Activity Logs */}
                <Route path="/activity" element={<ProtectedRoute adminOnly={true}><ActivityLogs /></ProtectedRoute>} />

                {/* Notifications */}
                <Route path="/notifications" element={<Notifications />} />

                {/* Settings */}
                <Route path="/settings" element={<ProtectedRoute adminOnly={true}><Settings /></ProtectedRoute>} />

                {/* Reports */}
                <Route path="/reports" element={<ProtectedRoute adminOnly={true}><Reports /></ProtectedRoute>} />

                {/* Users / Profile */}
                <Route path="/users" element={<ProtectedRoute adminOnly={true}><Users /></ProtectedRoute>} />
                <Route path="/profile" element={<UserProfile />} />

                {/* Account */}
                <Route path="/change-password" element={<ChangePassword />} />
            </Route>

            {/* 404 fallback */}
            <Route path="*" element={<Navigate to="/login" replace />} />

        </Routes>
    );
};

export default AppRoutes;
