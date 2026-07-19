import React, { useEffect, useState } from "react";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Tooltip,
    Legend,
    Filler
} from "chart.js";

import { Line } from "react-chartjs-2";

import { getMonthlyUploads } from "../../api/dashboardApi";

import "./ActivitySummary.css";

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Tooltip,
    Legend,
    Filler
);

const ActivitySummary = () => {

    const [uploads, setUploads] = useState([]);

    useEffect(() => {

        loadData();

    }, []);

    const loadData = async () => {

        try {

            const data = await getMonthlyUploads();

            setUploads(data);

        }
        catch (error) {

            console.log(error);

        }

    };

    const data = {

        labels: uploads.map(x => x.month),

        datasets: [

            {

                label: "Uploads",

                data: uploads.map(x => x.count),

                borderColor: "#2563EB",

                backgroundColor: "rgba(37,99,235,.15)",

                fill: true,

                tension: .4,

                pointRadius: 5,

                pointBackgroundColor: "#2563EB"

            }

        ]

    };

    const options = {

        responsive: true,

        maintainAspectRatio: false,

        plugins: {

            legend: {

                display: false

            }

        },

        scales: {

            y: {

                beginAtZero: true,

                ticks: {

                    stepSize: 1

                }

            }

        }

    };

    return (

        <div className="activity-card">

            <div className="activity-header">

                <h4>

                    Activity Summary

                </h4>

            </div>

            <div className="activity-body">

                <Line

                    data={data}

                    options={options}

                />

            </div>

        </div>

    );

};

export default ActivitySummary;