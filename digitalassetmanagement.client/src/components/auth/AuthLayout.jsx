import React from "react";
import "../../styles/auth.css";

const AuthLayout = ({ title, children }) => {
    return (
        <div className="auth-container">
            <div className="auth-card">

                <div className="text-center mb-4">
                    <h2 className="fw-bold text-primary">
                        Digital Asset Management
                    </h2>

                    <p className="text-muted">{title}</p>
                </div>

                {children}

            </div>
        </div>
    );
};

export default AuthLayout;