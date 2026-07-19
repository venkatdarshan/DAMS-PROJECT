import React from "react";
import { FaEye, FaEdit, FaTrash } from "react-icons/fa";
import { formatDate } from "../../utils/dateUtils";

const AssetTable = ({
    assets = [],
    onView,
    onEdit,
    onDelete,
}) => {
    return (
        <div className="card shadow-sm border-0">
            <div className="card-body">
                <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">

                        <thead className="table-light">
                            <tr>
                                <th>#</th>
                                <th>Title</th>
                                <th>File Name</th>
                                <th>File Type</th>
                                <th>File Size</th>
                                <th>Category</th>
                                <th>Uploaded</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>

                            {assets.length > 0 ? (

                                assets.map((asset, index) => (

                                    <tr key={asset.assetId}>

                                        <td>{index + 1}</td>

                                        <td>{asset.title}</td>

                                        <td>{asset.fileName}</td>

                                        <td>{asset.fileType}</td>

                                        <td>{asset.fileSize}</td>

                                        <td>{asset.categoryId}</td>

                                        <td>
                                            {formatDate(asset.uploadedAt)}
                                        </td>

                                        <td>

                                            <button
                                                className="btn btn-sm btn-info me-2"
                                                onClick={() => onView(asset.assetId)}
                                            >
                                                <FaEye />
                                            </button>

                                            <button
                                                className="btn btn-sm btn-warning me-2"
                                                onClick={() => onEdit(asset.assetId)}
                                            >
                                                <FaEdit />
                                            </button>

                                            <button
                                                className="btn btn-sm btn-danger"
                                                onClick={() => onDelete(asset.assetId)}
                                            >
                                                <FaTrash />
                                            </button>

                                        </td>

                                    </tr>

                                ))

                            ) : (

                                <tr>

                                    <td
                                        colSpan="8"
                                        className="text-center py-4"
                                    >
                                        No Assets Found
                                    </td>

                                </tr>

                            )}

                        </tbody>

                    </table>
                </div>
            </div>
        </div>
    );
};

export default AssetTable;