import React from "react";
import AppRoutes from "./routes/AppRoutes";

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "react-toastify/dist/ReactToastify.css";

import { ToastContainer } from "react-toastify";

function App() {

    return (
        <>

            <AppRoutes />
            

            <ToastContainer position="top-right"autoClose={3000}
            />

        </>
    );

}

export default App;