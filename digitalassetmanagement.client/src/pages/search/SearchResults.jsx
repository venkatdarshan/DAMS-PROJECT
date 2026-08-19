import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { searchAssets } from "../../api/assetApi";
import { getCategories } from "../../api/categoryApi";
import { getAllTags } from "../../api/tagApi";
import { getAllFolders } from "../../api/folderApi";
import { addFavorite, removeFavorite } from "../../api/favoriteApi";
import {
    FaHeart,
    FaRegHeart,
    FaFolder,
    FaUser,
    FaCalendarAlt,
    FaHdd,
    FaArrowLeft
} from "react-icons/fa";
import "./SearchResults.css";

/* ── Helper formats ── */
const formatBytes = (bytes) => {
    if (!bytes) return "0 B";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1073741824) return `${(bytes / 1048576).toFixed(1)} MB`;
    return `${(bytes / 1073741824).toFixed(2)} GB`;
};

const getFileIcon = (fileType) => {
    if (!fileType) return { icon: "📄", bg: "#f1f5f9", color: "#64748b" };
    const t = fileType.toLowerCase();
    if (t.includes("pdf")) return { icon: "📕", bg: "#fef2f2", color: "#ef4444" };
    if (t.startsWith("image")) return { icon: "🖼️", bg: "#f0fdf4", color: "#22c55e" };
    if (t.includes("video")) return { icon: "🎬", bg: "#fff7ed", color: "#f97316" };
    if (t.includes("word") || t.includes("document") || t.includes("docx")) return { icon: "📝", bg: "#eff6ff", color: "#3b82f6" };
    if (t.includes("zip") || t.includes("rar") || t.includes("tar")) return { icon: "🗄️", bg: "#fef3c7", color: "#d97706" };
    if (t.includes("sheet") || t.includes("excel")) return { icon: "📊", bg: "#f0fdf4", color: "#16a34a" };
    return { icon: "📄", bg: "#f8fafc", color: "#64748b" };
};

const escapeRegExp = (string) => {
    return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const highlightText = (text, query) => {
    if (!text || !query) return text;
    const clean = query.trim();
    if (!clean) return text;

    const regex = new RegExp(`(${escapeRegExp(clean)})`, "gi");
    const parts = text.split(regex);

    return parts.map((part, i) =>
        regex.test(part) ? <mark key={i} className="search-highlight">{part}</mark> : part
    );
};

const SearchResults = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();

    const queryParam = searchParams.get("q") || "";
    const searchModeParam = searchParams.get("searchMode") || "Hybrid";
    const categoryParam = searchParams.get("category") || "";
    const tagParam = searchParams.get("tag") || "";
    const folderParam = searchParams.get("folder") || "";
    const typeParam = searchParams.get("type") || "";
    const fromDateParam = searchParams.get("fromDate") || "";
    const toDateParam = searchParams.get("toDate") || "";
    const sortByParam = searchParams.get("sortBy") || "relevance";
    const sortOrderParam = searchParams.get("sortOrder") || "desc";
    
    // Search Results State
    const [results, setResults] = useState([]);
    const [totalCount, setTotalCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [totalPages, setTotalPages] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize] = useState(10);

    // Filter Metadata List
    const [categories, setCategories] = useState([]);
    const [tags, setTags] = useState([]);
    const [folders, setFolders] = useState([]);

    // Selected Filters State (Controlled Inputs)
    const [selectedSearchMode, setSelectedSearchMode] = useState(searchModeParam);
    const [selectedCategory, setSelectedCategory] = useState(categoryParam);
    const [selectedTag, setSelectedTag] = useState(tagParam);
    const [selectedFolder, setSelectedFolder] = useState(folderParam);
    const [selectedFileType, setSelectedFileType] = useState(typeParam);
    const [fromDate, setFromDate] = useState(fromDateParam);
    const [toDate, setToDate] = useState(toDateParam);
    const [sortBy, setSortBy] = useState(sortByParam);
    const [sortOrder, setSortOrder] = useState(sortOrderParam);

    // Empty search redirect check (redirect only if no query AND no filters provided)
    useEffect(() => {
        const q = searchParams.get("q");
        const category = searchParams.get("category");
        const folder = searchParams.get("folder");
        const type = searchParams.get("type");
        const tag = searchParams.get("tag");
        const fromDate = searchParams.get("fromDate");
        const toDate = searchParams.get("toDate");

        const hasAnyQueryOrFilter = (q && q.trim() !== "") || category || folder || type || tag || fromDate || toDate;
        if (!hasAnyQueryOrFilter) {
            navigate("/assets");
        }
    }, [searchParams, navigate]);

    // Synchronize inputs state with URL parameters (for browser back/forward and refresh)
    useEffect(() => {
        setSelectedSearchMode(searchModeParam);
        setSelectedCategory(categoryParam);
        setSelectedTag(tagParam);
        setSelectedFolder(folderParam);
        setSelectedFileType(typeParam);
        setFromDate(fromDateParam);
        setToDate(toDateParam);
        setSortBy(sortByParam);
        setSortOrder(sortOrderParam);
    }, [searchParams, searchModeParam, categoryParam, tagParam, folderParam, typeParam, fromDateParam, toDateParam, sortByParam, sortOrderParam]);

    // Reset pagination when query or filter parameter changes
    useEffect(() => {
        setCurrentPage(1);
    }, [queryParam, searchModeParam, categoryParam, tagParam, folderParam, typeParam, fromDateParam, toDateParam]);

    // Load filter options once
    useEffect(() => {
        const loadMetadata = async () => {
            try {
                const [catRes, tagRes, foldRes] = await Promise.allSettled([
                    getCategories(),
                    getAllTags(),
                    getAllFolders()
                ]);

                if (catRes.status === "fulfilled") {
                    setCategories(catRes.value.data || catRes.value || []);
                }
                if (tagRes.status === "fulfilled") {
                    setTags(tagRes.value.data || tagRes.value || []);
                }
                if (foldRes.status === "fulfilled") {
                    setFolders(foldRes.value.data || foldRes.value || []);
                }
            } catch (err) {
                console.error("Filter metadata error:", err);
            }
        };
        loadMetadata();
    }, []);

    // Perform query request when params change
    useEffect(() => {
        executeSearch();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchParams, currentPage]);

    const executeSearch = async () => {
        try {
            setLoading(true);
            const payload = {
                q: queryParam || null,
                query: queryParam || null,
                searchMode: selectedSearchMode || "Hybrid",
                category: categoryParam ? Number(categoryParam) : null,
                categoryId: categoryParam ? Number(categoryParam) : null,
                tag: tagParam ? Number(tagParam) : null,
                tagId: tagParam ? Number(tagParam) : null,
                folder: folderParam ? Number(folderParam) : null,
                folderId: folderParam ? Number(folderParam) : null,
                type: typeParam || null,
                fileType: typeParam || null,
                fromDate: fromDateParam ? new Date(fromDateParam).toISOString() : null,
                toDate: toDateParam ? new Date(toDateParam).toISOString() : null,
                sortBy: sortByParam || "relevance",
                sortOrder: sortOrderParam || "desc",
                page: currentPage,
                pageSize: pageSize
            };

            const res = await searchAssets(payload);
            
            if (res && (res.success || Array.isArray(res.items) || Array.isArray(res.data))) {
                const itemsList = res.items || res.data || [];
                setResults(itemsList);
                setTotalCount(res.totalCount !== undefined ? res.totalCount : itemsList.length);
                setTotalPages(res.totalPages !== undefined ? res.totalPages : (itemsList.length > 0 ? 1 : 0));
            } else {
                setResults([]);
                setTotalCount(0);
                setTotalPages(0);
            }
        } catch (err) {
            console.error("Search API Error:", err);
            setResults([]);
            setTotalCount(0);
            setTotalPages(0);
            toast.error("Failed to fetch search results.");
        } finally {
            setLoading(false);
        }
    };

    const handleApplyFilters = () => {
        const params = {};
        if (queryParam) params.q = queryParam;
        if (selectedSearchMode) params.searchMode = selectedSearchMode;
        if (selectedCategory) params.category = selectedCategory;
        if (selectedTag) params.tag = selectedTag;
        if (selectedFolder) params.folder = selectedFolder;
        if (selectedFileType) params.type = selectedFileType;
        if (fromDate) params.fromDate = fromDate;
        if (toDate) params.toDate = toDate;
        params.sortBy = sortBy;
        params.sortOrder = sortOrder;

        setSearchParams(params);
        setCurrentPage(1); // reset to page 1
    };

    const handleSortChange = (newSortBy, newSortOrder) => {
        const params = {};
        if (queryParam) params.q = queryParam;
        if (selectedSearchMode) params.searchMode = selectedSearchMode;
        if (selectedCategory) params.category = selectedCategory;
        if (selectedTag) params.tag = selectedTag;
        if (selectedFolder) params.folder = selectedFolder;
        if (selectedFileType) params.type = selectedFileType;
        if (fromDate) params.fromDate = fromDate;
        if (toDate) params.toDate = toDate;
        params.sortBy = newSortBy;
        params.sortOrder = newSortOrder;

        setSearchParams(params);
        setCurrentPage(1);
    };

    const handleClearFilters = () => {
        setSelectedSearchMode("Hybrid");
        setSelectedCategory("");
        setSelectedTag("");
        setSelectedFolder("");
        setSelectedFileType("");
        setFromDate("");
        setToDate("");
        const params = {};
        if (queryParam) params.q = queryParam;
        params.searchMode = "Hybrid";
        params.sortBy = "relevance";
        params.sortOrder = "desc";
        setSearchParams(params);
        setCurrentPage(1);
    };

    const toggleFavoriteStatus = async (assetId, isFav) => {
        try {
            if (isFav) {
                await removeFavorite(assetId);
                toast.success("Removed from favorites.");
            } else {
                await addFavorite({ assetId });
                toast.success("Added to favorites.");
            }
            executeSearch(); // refresh status
        } catch (err) {
            console.error(err);
            toast.error("Failed to update favorite status.");
        }
    };

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setCurrentPage(newPage);
        }
    };

    return (
        <div className="search-results-page">
            {/* Header toolbar */}
            <div className="search-results-header">
                <button className="back-to-assets-btn" onClick={() => navigate("/assets")}>
                    <FaArrowLeft /> Back to Assets
                </button>
                <h1>Search Results{queryParam ? ` for "${queryParam}"` : ""}</h1>
            </div>

            <div className="search-results-layout">
                {/* ── LEFT PANEL: FILTERS SIDEBAR ── */}
                <aside className="search-filters-sidebar">
                    <div className="sidebar-header">
                        <h3>Filters</h3>
                        <button className="clear-all-link-btn" onClick={handleClearFilters}>
                            Clear All
                        </button>
                    </div>

                    <div className="filter-group">
                        <label>Search Mode</label>
                        <select
                            value={selectedSearchMode}
                            onChange={(e) => setSelectedSearchMode(e.target.value)}
                        >
                            <option value="Hybrid">⚡ Hybrid Search</option>
                            <option value="Semantic">✨ AI Semantic Search</option>
                            <option value="Keyword">🔍 Keyword Search</option>
                        </select>
                    </div>

                    <div className="filter-group">
                        <label>Logical Type</label>
                        <select
                            value={selectedFileType}
                            onChange={(e) => setSelectedFileType(e.target.value)}
                        >
                            <option value="">All Types</option>
                            <option value="image">Image</option>
                            <option value="pdf">PDF</option>
                            <option value="video">Video</option>
                            <option value="document">Office Document</option>
                        </select>
                    </div>

                    <div className="filter-group">
                        <label>Category</label>
                        <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                        >
                            <option value="">All Categories</option>
                            <option value="0">General</option>
                            {categories.map((c) => (
                                <option key={c.categoryId} value={c.categoryId}>
                                    {c.categoryName}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="filter-group">
                        <label>Folder</label>
                        <select
                            value={selectedFolder}
                            onChange={(e) => setSelectedFolder(e.target.value)}
                        >
                            <option value="">All Folders</option>
                            {folders.map((f) => (
                                <option key={f.folderId} value={f.folderId}>
                                    {f.folderName}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="filter-group">
                        <label>Tag</label>
                        <select
                            value={selectedTag}
                            onChange={(e) => setSelectedTag(e.target.value)}
                        >
                            <option value="">All Tags</option>
                            {tags.map((t) => (
                                <option key={t.tagId} value={t.tagId}>
                                    {t.tagName}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="filter-group">
                        <label>Upload From</label>
                        <input
                            type="date"
                            value={fromDate}
                            onChange={(e) => setFromDate(e.target.value)}
                        />
                    </div>

                    <div className="filter-group">
                        <label>Upload To</label>
                        <input
                            type="date"
                            value={toDate}
                            onChange={(e) => setToDate(e.target.value)}
                        />
                    </div>

                    <button className="apply-filters-btn" onClick={handleApplyFilters}>
                        Apply Filters
                    </button>
                </aside>

                {/* ── RIGHT PANEL: RESULTS LIST ── */}
                <main className="search-results-list-wrap">
                    {/* Top Stats & Sorting Toolbar */}
                    <div className="results-toolbar">
                        <span className="results-count-text">
                            {totalCount} results found
                        </span>

                        <div className="sort-group">
                            <label>Sort By:</label>
                            <select
                                value={sortBy}
                                onChange={(e) => handleSortChange(e.target.value, sortOrder)}
                            >
                                <option value="relevance">Relevance</option>
                                <option value="newest">Newest</option>
                                <option value="oldest">Oldest</option>
                                <option value="name">Name A-Z</option>
                                <option value="name_desc">Name Z-A</option>
                                <option value="size">Largest Size</option>
                                <option value="smallest">Smallest Size</option>
                                <option value="downloads">Most Downloaded</option>
                            </select>
                            <select
                                value={sortOrder}
                                onChange={(e) => handleSortChange(sortBy, e.target.value)}
                                style={{ marginLeft: "8px" }}
                            >
                                <option value="desc">Descending</option>
                                <option value="asc">Ascending</option>
                            </select>
                        </div>
                    </div>

                    {/* Results Cards List */}
                    {loading ? (
                        <div className="results-loading-state">
                            <div className="results-spinner" />
                            <p>Searching assets...</p>
                        </div>
                    ) : results.length > 0 ? (
                        <div className="results-cards-grid">
                            {results.map((asset) => {
                                const { icon, bg, color } = getFileIcon(asset.fileType);
                                return (
                                    <div
                                        key={asset.assetId}
                                        className="search-result-card"
                                        onClick={() => navigate(`/assets/details/${asset.assetId}`)}
                                    >
                                        {/* File Thumbnail Indicator */}
                                        <div className="asset-thumbnail-wrap" style={{ background: bg, color }}>
                                            {icon}
                                        </div>

                                        {/* Main metadata details */}
                                        <div className="asset-metadata-info">
                                            <div className="title-row">
                                                <h3 className="asset-card-title">
                                                    {highlightText(asset.title, queryParam)}
                                                </h3>
                                                <button
                                                    className={`fav-star-btn ${asset.isFavorite ? "favorite" : ""}`}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        toggleFavoriteStatus(asset.assetId, asset.isFavorite);
                                                    }}
                                                    title={asset.isFavorite ? "Remove favorite" : "Add favorite"}
                                                >
                                                    {asset.isFavorite ? <FaHeart /> : <FaRegHeart />}
                                                </button>
                                            </div>

                                            <div className="details-tags-row">
                                                <span className="metadata-tag font-bold">
                                                    {(asset.fileType ? (asset.fileType.includes("/") ? asset.fileType.split("/")[1] : asset.fileType) : "FILE").toUpperCase()}
                                                </span>
                                                <span className="metadata-tag text-emerald">
                                                    {asset.categoryName || "General"}
                                                </span>
                                                {asset.folderId && (
                                                    <span className="metadata-tag text-purple">
                                                        <FaFolder style={{ marginRight: "4px" }} /> Folder
                                                    </span>
                                                )}
                                                {asset.matchType === "Semantic" && (
                                                    <span className="metadata-tag match-badge semantic" title="Matched via AI vector similarity">
                                                        ✨ AI Match {asset.relevanceScore}%
                                                    </span>
                                                )}
                                                {asset.matchType === "Hybrid" && (
                                                    <span className="metadata-tag match-badge hybrid" title="Matched via Hybrid Keyword + AI similarity">
                                                        ⚡ Hybrid Match {asset.relevanceScore}%
                                                    </span>
                                                )}
                                                {asset.matchType === "Keyword" && (
                                                    <span className="metadata-tag match-badge keyword" title="Matched via Keyword Search">
                                                        🔍 Keyword Match
                                                    </span>
                                                )}
                                            </div>

                                            {/* Snippet highlighted match */}
                                            {asset.highlightedMatch && (
                                                <div className="highlighted-match-snippet">
                                                    {highlightText(asset.highlightedMatch, queryParam)}
                                                </div>
                                            )}

                                            <div className="footer-details-row">
                                                <span>
                                                    <FaUser /> {asset.uploadedBy || "Unknown"}
                                                </span>
                                                <span>
                                                    <FaCalendarAlt /> {asset.uploadedAt ? new Date(asset.uploadedAt).toLocaleDateString() : "-"}
                                                </span>
                                                <span>
                                                    <FaHdd /> {formatBytes(asset.fileSize)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        /* Empty state helper suggestions */
                        <div className="search-empty-state-wrap">
                            <div className="empty-face-icon">🔍</div>
                            <h2>No assets found</h2>
                            <p>We couldn't find anything matching "{queryParam}".</p>
                            <div className="search-tips-box">
                                <h4>Helpful suggestions:</h4>
                                <ul>
                                    <li>Try a different keyword or phrase.</li>
                                    <li>Double check spelling and typos.</li>
                                    <li>Remove some filters on the left sidebar to broaden the search.</li>
                                    <li>Search by dynamic tags or category folders instead.</li>
                                </ul>
                            </div>
                        </div>
                    )}

                    {/* Pagination Controls Footer */}
                    {totalPages > 1 && (
                        <div className="search-pagination-footer">
                            <button
                                className="pag-btn"
                                disabled={currentPage === 1}
                                onClick={() => handlePageChange(currentPage - 1)}
                            >
                                Previous
                            </button>
                            
                            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pNum) => (
                                <button
                                    key={pNum}
                                    className={`pag-btn ${currentPage === pNum ? "active" : ""}`}
                                    onClick={() => handlePageChange(pNum)}
                                >
                                    {pNum}
                                </button>
                            ))}

                            <button
                                className="pag-btn"
                                disabled={currentPage === totalPages}
                                onClick={() => handlePageChange(currentPage + 1)}
                            >
                                Next
                            </button>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default SearchResults;
