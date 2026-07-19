import React from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import TopNavbar from "./TopNavbar";
import Chatbot from "../components/chatbot/Chatbot";

import "./MainLayout.css";

const MainLayout = () => {

    return (

        <div className="layout">

            {/* Sidebar */}

            <Sidebar />

            {/* Main Content */}

            <div className="main-content">

                {/* Top Navbar */}

                <TopNavbar />

                {/* Page Content */}

                <div className="page-content">

                    <Outlet />

                </div>

            </div>

            {/* AI Chatbot */}
            <Chatbot />

        </div>

    );

};

export default MainLayout;