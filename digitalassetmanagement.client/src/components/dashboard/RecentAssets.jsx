import React, { useEffect, useState } from "react";
import { Table, Badge, Button } from "react-bootstrap";
import {
    FaFilePdf,
    FaFileImage,
    FaFileWord,
    FaFileAlt,
    FaEye,
    FaDownload
} from "react-icons/fa";

import { getRecentAssets } from "../../api/dashboardApi";

import "./RecentAssets.css";

const RecentAssets = () => {

    const [assets, setAssets] = useState([]);

    useEffect(() => {
        loadAssets();
    }, []);

    const loadAssets = async () => {

        try {

            const data = await getRecentAssets();

            setAssets(data);

        }
        catch (error) {

            console.log(error);

        }

    };

    const getIcon = (type) => {

        if (!type) return <FaFileAlt />;

        if (type.includes("pdf"))
            return <FaFilePdf color="#EF4444" />;

        if (type.includes("image"))
            return <FaFileImage color="#22C55E" />;

        if (type.includes("word"))
            return <FaFileWord color="#3B82F6" />;

        return <FaFileAlt color="#64748B" />;

    };

    return (

        <div className="recent-card">

            <div className="recent-header">

                <h4>

                    Recent Assets

                </h4>

            </div>

            <Table
                hover
                responsive
                className="align-middle mb-0"
            >

                <thead>

                    <tr>

                        <th>File</th>

                        <th>Type</th>

                        <th>Uploaded</th>

                        <th width="130">

                            Action

                        </th>

                    </tr>

                </thead>

                <tbody>

                    {

                        assets.length > 0 ?

                            assets.map(asset => (

                                <tr key={asset.assetId}>

                                    <td>

                                        <div className="file-info">

                                            <span className="file-icon">

                                                {getIcon(asset.fileType)}

                                            </span>

                                            <div>

                                                <strong>

                                                    {asset.title}

                                                </strong>

                                                <br />

                                                <small>

                                                    ID : {asset.assetId}

                                                </small>

                                            </div>

                                        </div>

                                    </td>

                                    <td>

                                        <Badge bg="primary">

                                            {asset.fileType}

                                        </Badge>

                                    </td>

                                    <td>

                                        {

                                            new Date(asset.uploadedAt)
                                                .toLocaleDateString()

                                        }

                                    </td>

                                    <td>

                                        <Button
                                            size="sm"
                                            variant="light"
                                            className="me-2"
                                        >

                                            <FaEye />

                                        </Button>

                                        <Button
                                            size="sm"
                                            variant="success"
                                        >

                                            <FaDownload />

                                        </Button>

                                    </td>

                                </tr>

                            ))

                            :

                            <tr>

                                <td
                                    colSpan="4"
                                    className="text-center p-5"
                                >

                                    No Assets Found

                                </td>

                            </tr>

                    }

                </tbody>

            </Table>

        </div>

    );

};

export default RecentAssets;