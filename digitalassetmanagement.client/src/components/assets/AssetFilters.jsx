import React from "react";
import { FaFilter } from "react-icons/fa";

const AssetFilters = ({
    searchData,
    categories = [],
    handleChange,
    handleSearch,
    handleReset
}) => {

    return (

        <div className="asset-filters">

            <button
                className="filter-btn"
                onClick={handleSearch}
            >
                <FaFilter />
                Filters
            </button>

            <select
                name="categoryId"
                value={searchData.categoryId ?? ""}
                onChange={handleChange}
                className="filter-select"
            >

                <option value="">
                    All Categories
                </option>

                {categories.map((category) => (

                    <option
                        key={category.categoryId}
                        value={category.categoryId}
                    >
                        {category.categoryName}
                    </option>

                ))}

            </select>
            <select
    name="fileType"
    value={searchData.fileType || ""}
    onChange={handleChange}
    className="filter-select"
>
    <option value="">All Types</option>
    <option value="image">Images</option>
    <option value="application/pdf">PDF</option>
    <option value="application">Documents</option>
</select>

            <select className="filter-select">

                <option>
                    Sort by: Newest
                </option>

                <option>
                    Oldest
                </option>

                <option>
                    Name
                </option>

            </select>

            <button
                className="reset-btn"
                onClick={handleReset}
            >
                Reset
            </button>

        </div>

    );

};

export default AssetFilters;