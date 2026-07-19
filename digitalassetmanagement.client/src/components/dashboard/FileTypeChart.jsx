import React, { useEffect, useState } from "react";
import { Doughnut } from "react-chartjs-2";
import {
    Chart as ChartJS,
    ArcElement,
    Tooltip,
    Legend
} from "chart.js";

import { getFileTypeChart } from "../../api/dashboardApi";
import "./FileTypeChart.css";

ChartJS.register(
    ArcElement,
    Tooltip,
    Legend
);

const FileTypeChart = () => {

    const [chartData, setChartData] = useState([]);

    useEffect(() => {
        loadChart();
    }, []);

    const loadChart = async () => {

        try {

            const data = await getFileTypeChart();
            setChartData(data);

        }
        catch (error) {

            console.error(error);

        }

    };

    const data = {

        labels: chartData.map(item => item.fileType),

        datasets: [

            {

                data: chartData.map(item => item.count),

                backgroundColor: [

                    "#3B82F6",
                    "#22C55E",
                    "#F59E0B",
                    "#EF4444",
                    "#8B5CF6",
                    "#06B6D4"

                ],

                borderWidth: 0

            }

        ]

    };

    const options = {

        responsive: true,

        maintainAspectRatio: false,

        plugins: {

            legend: {

                position: "right"

            }

        }

    };

    return (

        <div className="filetype-card">

            <div className="filetype-header">

                <h4>

                    File Types

                </h4>

            </div>

            <div className="filetype-body">

                <Doughnut

                    data={data}

                    options={options}

                />

            </div>

        </div>

    );

};

export default FileTypeChart;