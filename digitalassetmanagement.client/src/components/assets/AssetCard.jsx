import React from "react";
import { FaEllipsisV } from "react-icons/fa";

import "./AssetCard.css";


const AssetCard = ({
    asset,
    onView,
    onEdit,
    onDelete
}) => {


    const getFileIcon = () => {

        const type = asset.fileType?.toLowerCase() || "";


        if(type.includes("pdf"))
            return "📄";


        if(type.includes("image") || type.includes("jpg") || type.includes("png"))
            return "🖼️";


        if(type.includes("word") || type.includes("doc"))
            return "📘";


        if(type.includes("excel") || type.includes("sheet"))
            return "📊";


        if(type.includes("video") || type.includes("mp4"))
            return "🎬";


        return "📁";

    };



    const isImage = () => {

        const type = asset.fileType?.toLowerCase() || "";

        return (
            type.includes("image") ||
            type.includes("jpg") ||
            type.includes("jpeg") ||
            type.includes("png")
        );

    };



    const formatSize = (size)=>{

        if(!size)
            return "0 KB";


        if(size >= 1024 * 1024)
        {
            return `${(size/(1024*1024)).toFixed(1)} MB`;
        }


        return `${(size/1024).toFixed(1)} KB`;

    };



    return (

        <div className="asset-card">


            {/* menu */}

            <div className="card-menu">

                <FaEllipsisV/>


                <div className="menu-box">


                    <button onClick={onView}>
                        View
                    </button>


                    <button onClick={onEdit}>
                        Edit
                    </button>


                    <button onClick={onDelete}>
                        Delete
                    </button>


                </div>


            </div>





            {/* Preview */}

            <div
                className="asset-preview"
                onClick={onView}
            >

                {
                    isImage() && asset.filePath ?

<img
    src={`https://localhost:7267/uploads/${asset.fileName}`}
    alt={asset.title}
/>
                    :

                    <div className="file-icon">
                        {getFileIcon()}
                    </div>

                }


            </div>





            {/* Details */}

            <div className="asset-info">


                <h4 title={asset.title}>
                    {asset.title}
                </h4>



                <div className="asset-meta">


                    <span>
                        {asset.fileType}
                    </span>


                    <span>
                        {formatSize(asset.fileSize)}
                    </span>


                </div>



            </div>


        </div>

    );

};


export default AssetCard;