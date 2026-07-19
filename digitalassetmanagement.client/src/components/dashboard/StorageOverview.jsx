import React, { useEffect, useState } from "react";
import { FaDatabase } from "react-icons/fa";
import { getStorageUsage } from "../../api/dashboardApi";
import "./StorageOverview.css";

const StorageOverview = () => {

    const [storage, setStorage] = useState({});

    useEffect(() => {
        loadStorage();
    }, []);

    const loadStorage = async () => {

        try {

            const data = await getStorageUsage();
            setStorage(data);

        } catch (error) {

            console.error(error);

        }

    };

    const usedMB = storage.usedStorage
        ? (storage.usedStorage / 1024 / 1024).toFixed(2)
        : 0;

    const totalGB = storage.totalStorage
        ? (storage.totalStorage / 1024 / 1024 / 1024).toFixed(0)
        : 0;

    return (

        <div className="storage-card">

            <div className="storage-header">

                <div>

                    <h4>Storage Overview</h4>

                    <small>Current Usage</small>

                </div>

                <div className="storage-icon">

                    <FaDatabase />

                </div>

            </div>

            <div className="storage-body">

                <h2>

                    {usedMB} MB

                </h2>

                <p>

                    Used of {totalGB} GB

                </p>

                <div className="progress">

                    <div
                        className="progress-fill"
                        style={{
                            width: `${storage.usagePercentage || 0}%`
                        }}
                    ></div>

                </div>

                <div className="storage-footer">

                    <span>

                        {storage.usagePercentage || 0}% Used

                    </span>

                    <span>

                        {(100 - (storage.usagePercentage || 0)).toFixed(0)}% Free

                    </span>

                </div>

            </div>

        </div>

    );

};

export default StorageOverview;