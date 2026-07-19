import React from "react";

import "./UploadPreview.css";


const UploadPreview = ({ file }) => {


    if(!file)
    {
        return (

            <div className="upload-preview empty">

                <div className="preview-icon">
                    📂
                </div>

                <h4>
                    No file selected
                </h4>

                <p>
                    Upload a file to see preview
                </p>

            </div>

        );
    }



    const previewUrl = URL.createObjectURL(file);



    const isImage = file.type.startsWith("image");



    return (

        <div className="upload-preview">


            <h3>
                File Preview
            </h3>




            <div className="preview-box">


                {
                    isImage ?

                    <img

                        src={previewUrl}

                        alt="preview"

                    />

                    :

                    <div className="file-preview-icon">

                        📄

                    </div>

                }


            </div>





            <div className="file-details">


                <h4>
                    {file.name}
                </h4>



                <p>

                    {
                        (file.size / 1024).toFixed(2)
                    }
                    KB

                </p>



                <p>

                    {file.type}

                </p>


            </div>



        </div>

    );

};


export default UploadPreview;