import React, { useEffect, useState } from "react";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Tooltip,
    Legend
} from "chart.js";

import { Bar } from "react-chartjs-2";

import { getCategoryChart } from "../../api/dashboardApi";

import "./CategoryChart.css";

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Tooltip,
    Legend
);

const CategoryChart = () => {

    const [categories, setCategories] = useState([]);

    useEffect(() => {

        loadCategories();

    }, []);

    const loadCategories = async () => {

        try {

            const data = await getCategoryChart();

            setCategories(data);

        }
        catch (error) {

            console.log(error);

        }

    };

    const data = {

        labels: categories.map(item => item.category),

        datasets: [

            {

                label: "Assets",

                data: categories.map(item => item.count),

                backgroundColor: [

                    "#3B82F6",
                    "#22C55E",
                    "#F59E0B",
                    "#8B5CF6",
                    "#EF4444",
                    "#06B6D4"

                ],

                borderRadius: 10,
                borderSkipped: false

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

                    precision: 0

                }

            }

        }

    };

    return (

        <div className="category-card">

            <div className="category-header">

                <h4>

                    Assets by Category

                </h4>

            </div>

            <div className="category-body">

                <Bar
                    data={data}
                    options={options}
                />

            </div>

        </div>

    );

};

export default CategoryChart;