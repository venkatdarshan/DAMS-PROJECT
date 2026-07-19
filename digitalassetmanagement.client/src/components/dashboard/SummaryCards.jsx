import React, { useEffect, useState } from "react";
import { FaFolderOpen, FaUsers, FaList, FaTags } from "react-icons/fa";
import { getDashboardSummary } from "../../api/dashboardApi";
import "./SummaryCards.css";

const SummaryCards = () => {

    const [summary, setSummary] = useState({});

    useEffect(() => {
        loadSummary();
    }, []);

    const loadSummary = async () => {

        try {

            const data = await getDashboardSummary();
            setSummary(data);

        }
        catch (error) {

            console.error(error);

        }

    };

    const cards = [

        {
            title: "Total Assets",
            value: summary.totalAssets || 0,
            icon: <FaFolderOpen />,
            color: "#22C55E"
        },

        {
            title: "Total Users",
            value: summary.totalUsers || 0,
            icon: <FaUsers />,
            color: "#3B82F6"
        },

        {
            title: "Categories",
            value: summary.totalCategories || 0,
            icon: <FaList />,
            color: "#8B5CF6"
        },

        {
            title: "Tags",
            value: summary.totalTags || 0,
            icon: <FaTags />,
            color: "#F59E0B"
        }

    ];

    return (

        <div className="summary-grid">

            {

                cards.map((card, index) => (

                    <div
                        className="summary-card"
                        key={index}
                    >

                        <div>

                            <p className="summary-title">

                                {card.title}

                            </p>

                            <h2>

                                {card.value}

                            </h2>

                        </div>

                        <div
                            className="summary-icon"
                            style={{
                                background: card.color
                            }}
                        >

                            {card.icon}

                        </div>

                    </div>

                ))

            }

        </div>

    );

};

export default SummaryCards;