const PptxGenJS = require("pptxgenjs");
const path = require("path");

const pptx = new PptxGenJS();

pptx.layout = "LAYOUT_16x9";
pptx.author = "Department of Information Technology";
pptx.company = "Karpagam College of Engineering";
pptx.revision = "1.0";
pptx.title = "FSJ28 Internship Project - AI-Powered Digital Asset Management System";

// Define Color Palette
const COLORS = {
  NAVY: "0F172A",
  PRIMARY: "1E3A8A",
  ACCENT: "2563EB",
  LIGHT_BG: "F8FAFC",
  CARD_BG: "EFF6FF",
  DARK_TEXT: "1E293B",
  MUTED_TEXT: "475569",
  WHITE: "FFFFFF",
  SUCCESS: "059669",
  BORDER: "CBD5E1"
};

// Define Standard Header Helper
function addHeader(slide, titleText, subtitleText) {
  // Top Banner background
  slide.addShape("rect", {
    x: 0,
    y: 0,
    w: "100%",
    h: 1.1,
    fill: { color: COLORS.NAVY }
  });

  slide.addText(titleText, {
    x: 0.5,
    y: 0.15,
    w: 12.3,
    h: 0.5,
    fontSize: 22,
    bold: true,
    color: COLORS.WHITE,
    fontFace: "Arial"
  });

  slide.addText(subtitleText, {
    x: 0.5,
    y: 0.65,
    w: 12.3,
    h: 0.35,
    fontSize: 12,
    color: "93C5FD",
    fontFace: "Arial"
  });

  // Footer line
  slide.addShape("rect", {
    x: 0,
    y: 7.2,
    w: "100%",
    h: 0.3,
    fill: { color: COLORS.NAVY }
  });

  slide.addText("Karpagam College of Engineering | FSJ28 Internship Projects | Dept of IT (2025-26)", {
    x: 0.5,
    y: 7.22,
    w: 12.3,
    h: 0.25,
    fontSize: 10,
    color: "94A3B8",
    fontFace: "Arial"
  });
}

// -------------------------------------------------------------
// SLIDE 1: Title Slide
// -------------------------------------------------------------
let slide1 = pptx.addSlide();
slide1.background = { color: COLORS.NAVY };

// Decorative bar
slide1.addShape("rect", {
  x: 0.8,
  y: 1.2,
  w: 0.15,
  h: 4.8,
  fill: { color: COLORS.ACCENT }
});

slide1.addText("FSJ28 INTERNSHIP PROJECT PRESENTATION", {
  x: 1.2,
  y: 1.3,
  w: 11,
  h: 0.4,
  fontSize: 14,
  bold: true,
  color: "93C5FD",
  fontFace: "Arial"
});

slide1.addText("AI-Powered Digital Asset\nManagement System (DAMS)", {
  x: 1.2,
  y: 1.8,
  w: 11,
  h: 1.8,
  fontSize: 34,
  bold: true,
  color: COLORS.WHITE,
  fontFace: "Arial"
});

slide1.addText("Full Stack Enterprise System (ASP.NET Core Web API 9.0 + React.js 19 + MySQL + AI Assistant)", {
  x: 1.2,
  y: 3.7,
  w: 11,
  h: 0.6,
  fontSize: 16,
  color: "CBD5E1",
  fontFace: "Arial"
});

// Info Card Container
slide1.addShape("roundRect", {
  x: 1.2,
  y: 4.6,
  w: 11,
  h: 1.8,
  fill: { color: "1E293B" },
  line: { color: COLORS.ACCENT, width: 1 }
});

slide1.addText([
  { text: "Domain: ", options: { bold: true, color: COLORS.WHITE } },
  { text: "Enterprise Software Engineering & Artificial Intelligence\n", options: { color: "93C5FD" } },
  { text: "Institution: ", options: { bold: true, color: COLORS.WHITE } },
  { text: "Karpagam College of Engineering | Department of Information Technology (2025–26)\n", options: { color: "93C5FD" } },
  { text: "Tech Stack: ", options: { bold: true, color: COLORS.WHITE } },
  { text: "ASP.NET Core 9.0 API • React 19 • MySQL • EF Core • JWT Auth • OpenAI GPT-4o-mini", options: { color: "93C5FD" } }
], {
  x: 1.5,
  y: 4.8,
  w: 10.4,
  h: 1.4,
  fontSize: 13,
  fontFace: "Arial"
});

// -------------------------------------------------------------
// SLIDE 2: Problem Statement & Needs
// -------------------------------------------------------------
let slide2 = pptx.addSlide();
addHeader(slide2, "Problem Statement & Project Motivation", "Addressing key challenges in modern enterprise digital file lifecycle management");

const problemCards = [
  { title: "File Chaos & Duplication", text: "Organizations lose productivity storing files across scattered drives without unified metadata, tag taxonomy, or centralized search capability." },
  { title: "Version Confusion", text: "Teams risk sending outdated marketing assets or legal documents due to a lack of automated, structured version history control." },
  { title: "Security & Access Risk", text: "Uncontrolled asset distribution lacks token validation, role-based access permissioning, and real-time audit log tracking." },
  { title: "Complex Navigation", text: "Users struggle to locate specific features and assets without intelligent assistant support or quick command navigation." }
];

problemCards.forEach((card, idx) => {
  const xPos = 0.6 + (idx % 2) * 6.1;
  const yPos = 1.4 + Math.floor(idx / 2) * 2.7;

  slide2.addShape("roundRect", {
    x: xPos,
    y: yPos,
    w: 5.8,
    h: 2.4,
    fill: { color: COLORS.CARD_BG },
    line: { color: COLORS.BORDER, width: 1 }
  });

  slide2.addText(card.title, {
    x: xPos + 0.3,
    y: yPos + 0.25,
    w: 5.2,
    h: 0.4,
    fontSize: 16,
    bold: true,
    color: COLORS.PRIMARY,
    fontFace: "Arial"
  });

  slide2.addText(card.text, {
    x: xPos + 0.3,
    y: yPos + 0.75,
    w: 5.2,
    h: 1.4,
    fontSize: 13,
    color: COLORS.DARK_TEXT,
    fontFace: "Arial"
  });
});

// -------------------------------------------------------------
// SLIDE 3: Proposed Solution - DAMS Overview
// -------------------------------------------------------------
let slide3 = pptx.addSlide();
addHeader(slide3, "Proposed Solution — DAMS Platform Overview", "A centralized, intelligent digital asset platform for modern organizations");

slide3.addText("The Digital Asset Management System (DAMS) delivers an end-to-end cloud-ready platform for securely storing, organizing, previewing, and governing digital media assets.", {
  x: 0.6,
  y: 1.3,
  w: 12,
  h: 0.6,
  fontSize: 14,
  bold: true,
  color: COLORS.DARK_TEXT,
  fontFace: "Arial"
});

const solutionFeatures = [
  { topic: "Centralized Vault", desc: "Single source of truth for documents, images, and media assets with folder hierarchy and metadata tagging." },
  { topic: "Multi-Version History", desc: "Automatic tracking of file updates, enabling instant preview, downloading, or rollback of previous versions." },
  { topic: "RBAC & Security", desc: "JWT authentication, BCrypt password hashing, granular permission policies, and secure download tokens." },
  { topic: "AI Virtual Assistant", desc: "Natural language chatbot engine capable of direct application navigation, FAQs, and OpenAI assistance." },
  { topic: "Analytics & Audit Logs", desc: "Real-time storage statistics, asset distribution charts, download tracking, and audit logging." }
];

solutionFeatures.forEach((feat, idx) => {
  const yPos = 2.1 + idx * 0.95;

  slide3.addShape("roundRect", {
    x: 0.6,
    y: yPos,
    w: 12,
    h: 0.8,
    fill: { color: idx % 2 === 0 ? "F1F5F9" : "EFF6FF" },
    line: { color: COLORS.BORDER, width: 1 }
  });

  slide3.addText(feat.topic, {
    x: 0.8,
    y: yPos + 0.2,
    w: 3.2,
    h: 0.4,
    fontSize: 14,
    bold: true,
    color: COLORS.PRIMARY,
    fontFace: "Arial"
  });

  slide3.addText(feat.desc, {
    x: 4.1,
    y: yPos + 0.2,
    w: 8.3,
    h: 0.4,
    fontSize: 13,
    color: COLORS.DARK_TEXT,
    fontFace: "Arial"
  });
});

// -------------------------------------------------------------
// SLIDE 4: Standard Tech Stack for Project
// -------------------------------------------------------------
let slide4 = pptx.addSlide();
addHeader(slide4, "6-Layer Technical Stack Architecture", "Enterprise technology choices ensuring scalability, security, and performance");

const techTableData = [
  [
    { text: "Architectural Layer", options: { bold: true, fill: COLORS.PRIMARY, color: COLORS.WHITE, fontFace: "Arial" } },
    { text: "Technologies & Frameworks Employed", options: { bold: true, fill: COLORS.PRIMARY, color: COLORS.WHITE, fontFace: "Arial" } },
    { text: "Key Responsibility / Purpose", options: { bold: true, fill: COLORS.PRIMARY, color: COLORS.WHITE, fontFace: "Arial" } }
  ],
  [
    { text: "Frontend Layer", options: { bold: true, fontFace: "Arial" } },
    { text: "React 19, React Router v7, Axios, MUI, Bootstrap, Chart.js", options: { fontFace: "Arial" } },
    { text: "Dynamic SPA UI, real-time analytics charts, interactive chatbot GUI", options: { fontFace: "Arial" } }
  ],
  [
    { text: "Backend API Layer", options: { bold: true, fontFace: "Arial" } },
    { text: "ASP.NET Core 9.0 Web API (C#), RESTful Controllers", options: { fontFace: "Arial" } },
    { text: "Business logic, request routing, DTO validation, file handling", options: { fontFace: "Arial" } }
  ],
  [
    { text: "Database Layer", options: { bold: true, fontFace: "Arial" } },
    { text: "MySQL, Entity Framework Core 9.0 (Pomelo Provider)", options: { fontFace: "Arial" } },
    { text: "Relational persistence, model mapping, transactions, index optimization", options: { fontFace: "Arial" } }
  ],
  [
    { text: "Security Layer", options: { bold: true, fontFace: "Arial" } },
    { text: "JWT Bearer Tokens, BCrypt Hashing, Custom RBAC Policies", options: { fontFace: "Arial" } },
    { text: "Identity management, claims validation, media streaming protection", options: { fontFace: "Arial" } }
  ],
  [
    { text: "AI / Assistant Layer", options: { bold: true, fontFace: "Arial" } },
    { text: "Natural Language Intent Parser Engine + OpenAI GPT-4o-mini API", options: { fontFace: "Arial" } },
    { text: "Intent recognition, auto UI navigation, context domain answering", options: { fontFace: "Arial" } }
  ],
  [
    { text: "Storage & File Server", options: { bold: true, fontFace: "Arial" } },
    { text: "ASP.NET Core Static File Server (`wwwroot/Uploads`)", options: { fontFace: "Arial" } },
    { text: "Physical media storage, MIME-type streaming, byte-range delivery", options: { fontFace: "Arial" } }
  ]
];

slide4.addTable(techTableData, {
  x: 0.6,
  y: 1.4,
  w: 12,
  h: 5.2,
  colW: [2.5, 4.5, 5.0],
  border: { pt: 1, color: COLORS.BORDER },
  fontSize: 11,
  color: COLORS.DARK_TEXT,
  fontFace: "Arial"
});

// -------------------------------------------------------------
// SLIDE 5: Key Functional Modules
// -------------------------------------------------------------
let slide5 = pptx.addSlide();
addHeader(slide5, "Five Core Functional Modules", "Deconstructed module architecture of the Digital Asset Management System");

const modules = [
  { title: "1. Auth & Access Control", items: ["JWT Token Generation", "BCrypt Password Hashing", "Role Permission (Admin/User)", "Password Reset Tokens"] },
  { title: "2. Asset & Version Management", items: ["Multi-file Upload & Preview", "Metadata (Size, Format, Res)", "Asset Versioning History", "Streaming & Secure Download"] },
  { title: "3. Taxonomy & Folder System", items: ["Hierarchical Folder Tree", "Dynamic Categories", "Custom Tagging Taxonomy", "Asset-Tag Mapping Matrix"] },
  { title: "4. Sharing & Collaboration", items: ["Granular Asset Sharing", "Restricted User Access", "Personal Favorites Vault", "Asset Comments & Feedback"] },
  { title: "5. Analytics & AI Navigation", items: ["Real-time KPI Dashboard", "Activity & Audit Trail", "NLP Command Router", "OpenAI Assistant Bot"] }
];

modules.forEach((mod, idx) => {
  const xPos = 0.5 + idx * 2.45;

  slide5.addShape("roundRect", {
    x: xPos,
    y: 1.4,
    w: 2.35,
    h: 5.3,
    fill: { color: COLORS.CARD_BG },
    line: { color: COLORS.ACCENT, width: 1 }
  });

  slide5.addText(mod.title, {
    x: xPos + 0.1,
    y: 1.5,
    w: 2.15,
    h: 0.7,
    fontSize: 13,
    bold: true,
    color: COLORS.PRIMARY,
    align: "center",
    fontFace: "Arial"
  });

  const bulletList = mod.items.map(item => ({ text: item, options: { bullet: true, fontSize: 11, color: COLORS.DARK_TEXT, spaceAfter: 8 } }));

  slide5.addText(bulletList, {
    x: xPos + 0.15,
    y: 2.4,
    w: 2.05,
    h: 4.1,
    fontFace: "Arial"
  });
});

// -------------------------------------------------------------
// SLIDE 6: Backend Architecture - ASP.NET Core API
// -------------------------------------------------------------
let slide6 = pptx.addSlide();
addHeader(slide6, "Backend Web API Architecture (ASP.NET Core 9.0)", "Clean layered architecture with dependency injection and repository design");

slide6.addShape("roundRect", {
  x: 0.6,
  y: 1.4,
  w: 12,
  h: 5.3,
  fill: { color: COLORS.LIGHT_BG },
  line: { color: COLORS.BORDER, width: 1 }
});

const backendBlocks = [
  { title: "API Controllers (REST Endpoints)", text: "Handles incoming HTTP requests, standardizes HTTP response status codes, formats JSON output, and enforces JWT Authorize attributes (`AssetsController`, `AuthController`, `DashboardController`, `ChatbotController`)." },
  { title: "Service & Business Logic Layer", text: "Encapsulates application business rules, file MIME validation, password policy validation, activity audit generation, and AI prompt context processing (`AssetService`, `AuthService`, `ChatbotService`, `DashboardService`)." },
  { title: "Data Access & Repository Layer", text: "Utilizes EF Core `ApplicationDbContext` with MySQL database provider, managing entity relationships, cascade behavior, DTO mappings, and LINQ query optimization." },
  { title: "Security & Middleware Layer", text: "Configures CORS policy, Swagger OpenAPI interactive documentation, JWT bearer verification, static file serving middleware, and global exception logging." }
];

backendBlocks.forEach((block, idx) => {
  const yPos = 1.6 + idx * 1.25;

  slide6.addShape("roundRect", {
    x: 0.9,
    y: yPos,
    w: 11.4,
    h: 1.1,
    fill: { color: COLORS.WHITE },
    line: { color: COLORS.ACCENT, width: 1 }
  });

  slide6.addText(block.title, {
    x: 1.1,
    y: yPos + 0.1,
    w: 11,
    h: 0.35,
    fontSize: 14,
    bold: true,
    color: COLORS.PRIMARY,
    fontFace: "Arial"
  });

  slide6.addText(block.text, {
    x: 1.1,
    y: yPos + 0.45,
    w: 11,
    h: 0.55,
    fontSize: 11,
    color: COLORS.DARK_TEXT,
    fontFace: "Arial"
  });
});

// -------------------------------------------------------------
// SLIDE 7: Frontend Architecture - React 19 SPA
// -------------------------------------------------------------
let slide7 = pptx.addSlide();
addHeader(slide7, "Frontend Architecture (React 19 Single Page Application)", "Modern, responsive client interface designed for fluid user experience");

const clientCards = [
  { title: "Router & Layout Grid", detail: "React Router v7 with protected routes (`ProtectedRoute.jsx`), responsive navbar, sidebar navigation, and `MainLayout.jsx` wrapper." },
  { title: "Interactive UI Controls", detail: "Material-UI components combined with Bootstrap 5, interactive data tables, upload drag-and-drop zones, and SweetAlert2 confirmation dialogs." },
  { title: "Data Visualizations", detail: "Chart.js and `react-chartjs-2` integration rendering storage allocation breakdown charts and activity frequency timelines." },
  { title: "API Integration & State", detail: "Centralized Axios HTTP instance (`api.js`) with automatic JWT bearer authorization header injection and uniform error handling." }
];

clientCards.forEach((c, idx) => {
  const xPos = 0.6 + (idx % 2) * 6.1;
  const yPos = 1.5 + Math.floor(idx / 2) * 2.7;

  slide7.addShape("roundRect", {
    x: xPos,
    y: yPos,
    w: 5.8,
    h: 2.4,
    fill: { color: COLORS.CARD_BG },
    line: { color: COLORS.BORDER, width: 1 }
  });

  slide7.addText(c.title, {
    x: xPos + 0.3,
    y: yPos + 0.2,
    w: 5.2,
    h: 0.4,
    fontSize: 15,
    bold: true,
    color: COLORS.PRIMARY,
    fontFace: "Arial"
  });

  slide7.addText(c.detail, {
    x: xPos + 0.3,
    y: yPos + 0.7,
    w: 5.2,
    h: 1.5,
    fontSize: 12,
    color: COLORS.DARK_TEXT,
    fontFace: "Arial"
  });
});

// -------------------------------------------------------------
// SLIDE 8: Database Schema & Key Entities
// -------------------------------------------------------------
let slide8 = pptx.addSlide();
addHeader(slide8, "Database Schema & Entity Model (MySQL + EF Core)", "Normalized relational schema designed for transactional performance and data integrity");

const dbSchemaData = [
  [
    { text: "Database Table / Entity", options: { bold: true, fill: COLORS.PRIMARY, color: COLORS.WHITE } },
    { text: "Primary Columns & Attributes", options: { bold: true, fill: COLORS.PRIMARY, color: COLORS.WHITE } },
    { text: "Relationships & Foreign Keys", options: { bold: true, fill: COLORS.PRIMARY, color: COLORS.WHITE } }
  ],
  [
    { text: "Users & Roles", options: { bold: true } },
    { text: "UserId, FullName, Username, Email, PasswordHash, IsActive", options: {} },
    { text: "Many-to-Many via `UserRoles` (UserId, RoleId)", options: {} }
  ],
  [
    { text: "Assets & Versions", options: { bold: true } },
    { text: "AssetId, Title, FilePath, FileSize, FileType, VersionNumber", options: {} },
    { text: "FK to `Users` (UserId), FK to `Categories`, `Folders`", options: {} }
  ],
  [
    { text: "Categories & Tags", options: { bold: true } },
    { text: "CategoryId, TagId, Name, Description, ColorCode", options: {} },
    { text: "Many-to-Many via `AssetTags` (AssetId, TagId)", options: {} }
  ],
  [
    { text: "Shares & Favorites", options: { bold: true } },
    { text: "ShareId, SharedByUserId, SharedWithUserId, ExpiryDate", options: {} },
    { text: "FK to `Assets`, `Users`; `Favorites` (UserId, AssetId)", options: {} }
  ],
  [
    { text: "Logs & ChatHistory", options: { bold: true } },
    { text: "LogId, Action, Timestamp, Message, Response, NavigateUrl", options: {} },
    { text: "FK to `Users` (UserId) tracking activities and chat logs", options: {} }
  ]
];

slide8.addTable(dbSchemaData, {
  x: 0.6,
  y: 1.4,
  w: 12,
  h: 5.2,
  colW: [2.5, 4.5, 5.0],
  border: { pt: 1, color: COLORS.BORDER },
  fontSize: 11,
  color: COLORS.DARK_TEXT,
  fontFace: "Arial"
});

// -------------------------------------------------------------
// SLIDE 9: AI / ML Feature Details - Intelligent Virtual Assistant
// -------------------------------------------------------------
let slide9 = pptx.addSlide();
addHeader(slide9, "AI / ML Feature — Intelligent Assistant & Router", "Natural Language Intent Parser Engine combined with LLM Fallback");

slide9.addShape("roundRect", {
  x: 0.6,
  y: 1.4,
  w: 5.8,
  h: 5.3,
  fill: { color: COLORS.CARD_BG },
  line: { color: COLORS.ACCENT, width: 1 }
});

slide9.addText("Natural Language Intent Parser Engine", {
  x: 0.8,
  y: 1.6,
  w: 5.4,
  h: 0.4,
  fontSize: 16,
  bold: true,
  color: COLORS.PRIMARY,
  fontFace: "Arial"
});

slide9.addText([
  { text: "• Direct Action Commands: ", options: { bold: true } },
  { text: "Detects phrases like 'open dashboard', 'show tags', 'go to activity'.\n\n" },
  { text: "• Client GUI Dispatch: ", options: { bold: true } },
  { text: "Returns payload containing `NavigateUrl` triggering seamless client-side page routing.\n\n" },
  { text: "• Domain FAQ System: ", options: { bold: true } },
  { text: "Instantly answers DAM operational queries (how to upload resume, share files, reset password).\n\n" },
  { text: "• Zero Latency: ", options: { bold: true } },
  { text: "Executes pattern matching in <5ms without requiring external API tokens." }
], {
  x: 0.8,
  y: 2.1,
  w: 5.4,
  h: 4.4,
  fontSize: 12,
  color: COLORS.DARK_TEXT,
  fontFace: "Arial"
});

slide9.addShape("roundRect", {
  x: 6.8,
  y: 1.4,
  w: 5.8,
  h: 5.3,
  fill: { color: "F0FDF4" },
  line: { color: COLORS.SUCCESS, width: 1 }
});

slide9.addText("OpenAI LLM Integration & Persistence", {
  x: 7.0,
  y: 1.6,
  w: 5.4,
  h: 0.4,
  fontSize: 16,
  bold: true,
  color: COLORS.SUCCESS,
  fontFace: "Arial"
});

slide9.addText([
  { text: "• OpenAI GPT-4o-mini Integration: ", options: { bold: true } },
  { text: "Provides intelligent contextual answers when user queries fall outside predefined intent rules.\n\n" },
  { text: "• DAMS System Prompting: ", options: { bold: true } },
  { text: "Constrained with system prompt guidelines for accurate digital asset guidance.\n\n" },
  { text: "• Chat History Database Audit: ", options: { bold: true } },
  { text: "Saves all user prompts, bot responses, and timestamps into `ChatHistories` table.\n\n" },
  { text: "• Graceful Fallback: ", options: { bold: true } },
  { text: "Ensures UI stability with fallback guidance if external network is unavailable." }
], {
  x: 7.0,
  y: 2.1,
  w: 5.4,
  h: 4.4,
  fontSize: 12,
  color: COLORS.DARK_TEXT,
  fontFace: "Arial"
});

// -------------------------------------------------------------
// SLIDE 10: Asset Lifecycle & Multi-Version Management
// -------------------------------------------------------------
let slide10 = pptx.addSlide();
addHeader(slide10, "Asset Lifecycle & Multi-Version Control", "End-to-end management from upload to archiving and rollback");

const lifecycleSteps = [
  { step: "1. Upload & Validation", detail: "Validates MIME types, file size limits, and sanitizes filenames prior to storage." },
  { step: "2. Metadata Extraction", detail: "Extracts image dimensions, byte size, file extension, and assigns primary owner." },
  { step: "3. Categorization & Tagging", detail: "Assigns asset into hierarchical folders, categories, and custom keywords." },
  { step: "4. Version History Tracking", detail: "Preserves existing file versions upon re-upload with incremental `VersionNumber`." },
  { step: "5. Secure Streaming & Download", detail: "Streams file content with MIME headers and logs download record in `AssetDownloads`." }
];

lifecycleSteps.forEach((s, idx) => {
  const yPos = 1.5 + idx * 1.05;

  slide10.addShape("roundRect", {
    x: 0.6,
    y: yPos,
    w: 12,
    h: 0.9,
    fill: { color: COLORS.CARD_BG },
    line: { color: COLORS.BORDER, width: 1 }
  });

  slide10.addText(s.step, {
    x: 0.8,
    y: yPos + 0.25,
    w: 3.5,
    h: 0.4,
    fontSize: 14,
    bold: true,
    color: COLORS.PRIMARY,
    fontFace: "Arial"
  });

  slide10.addText(s.detail, {
    x: 4.4,
    y: yPos + 0.25,
    w: 8.0,
    h: 0.4,
    fontSize: 13,
    color: COLORS.DARK_TEXT,
    fontFace: "Arial"
  });
});

// -------------------------------------------------------------
// SLIDE 11: Security & Authentication Architecture
// -------------------------------------------------------------
let slide11 = pptx.addSlide();
addHeader(slide11, "Security Architecture & Access Control", "Multi-layered security preserving confidential assets and identity integrity");

const secCards = [
  { title: "JWT Bearer Tokens", text: "Issues cryptographically signed JWT tokens upon login, embedding UserId, Username, and Role claims with token lifetime validation." },
  { title: "Media Stream Token Query", text: "Specialized JWT bearer handler allowing token passage via URL query (`?token=...`) for protected HTML5 media preview and image rendering." },
  { title: "BCrypt Password Security", text: "Implements adaptive BCrypt hashing for stored user credentials, mitigating rainbow table attacks." },
  { title: "Role-Based Access Control (RBAC)", text: "Enforces Admin and User permission boundaries across API controllers and client-side view routers." }
];

secCards.forEach((sc, idx) => {
  const xPos = 0.6 + (idx % 2) * 6.1;
  const yPos = 1.5 + Math.floor(idx / 2) * 2.7;

  slide11.addShape("roundRect", {
    x: xPos,
    y: yPos,
    w: 5.8,
    h: 2.4,
    fill: { color: "F8FAFC" },
    line: { color: COLORS.ACCENT, width: 1 }
  });

  slide11.addText(sc.title, {
    x: xPos + 0.3,
    y: yPos + 0.2,
    w: 5.2,
    h: 0.4,
    fontSize: 15,
    bold: true,
    color: COLORS.PRIMARY,
    fontFace: "Arial"
  });

  slide11.addText(sc.text, {
    x: xPos + 0.3,
    y: yPos + 0.7,
    w: 5.2,
    h: 1.5,
    fontSize: 12,
    color: COLORS.DARK_TEXT,
    fontFace: "Arial"
  });
});

// -------------------------------------------------------------
// SLIDE 12: Analytics, Activity Auditing & Storage Monitoring
// -------------------------------------------------------------
let slide12 = pptx.addSlide();
addHeader(slide12, "Analytics, Audit Trails & Storage Dashboard", "Comprehensive operational visibility and compliance reporting");

slide12.addShape("roundRect", {
  x: 0.6,
  y: 1.4,
  w: 3.7,
  h: 5.3,
  fill: { color: COLORS.CARD_BG },
  line: { color: COLORS.ACCENT, width: 1 }
});

slide12.addText("Real-Time KPI Dashboard", {
  x: 0.8,
  y: 1.6,
  w: 3.3,
  h: 0.4,
  fontSize: 15,
  bold: true,
  color: COLORS.PRIMARY,
  fontFace: "Arial"
});

slide12.addText([
  { text: "• Total Assets Count\n\n", options: { bold: true } },
  { text: "• Overall Storage Used (MB/GB)\n\n", options: { bold: true } },
  { text: "• Active User Accounts\n\n", options: { bold: true } },
  { text: "• Category Allocation Pie Charts\n\n", options: { bold: true } },
  { text: "• Recent Activity Stream", options: { bold: true } }
], {
  x: 0.8,
  y: 2.2,
  w: 3.3,
  h: 4.3,
  fontSize: 12,
  color: COLORS.DARK_TEXT,
  fontFace: "Arial"
});

slide12.addShape("roundRect", {
  x: 4.75,
  y: 1.4,
  w: 3.7,
  h: 5.3,
  fill: { color: COLORS.CARD_BG },
  line: { color: COLORS.ACCENT, width: 1 }
});

slide12.addText("Activity & Audit Logs", {
  x: 4.95,
  y: 1.6,
  w: 3.3,
  h: 0.4,
  fontSize: 15,
  bold: true,
  color: COLORS.PRIMARY,
  fontFace: "Arial"
});

slide12.addText([
  { text: "• Audit Log Table: ", options: { bold: true } },
  { text: "Captures create, update, delete events with user ID & IP.\n\n" },
  { text: "• Download Tracking: ", options: { bold: true } },
  { text: "Records timestamps and recipient details for every file download.\n\n" },
  { text: "• Admin Audit View: ", options: { bold: true } },
  { text: "Allows security compliance inspection across system activities." }
], {
  x: 4.95,
  y: 2.2,
  w: 3.3,
  h: 4.3,
  fontSize: 12,
  color: COLORS.DARK_TEXT,
  fontFace: "Arial"
});

slide12.addShape("roundRect", {
  x: 8.9,
  y: 1.4,
  w: 3.7,
  h: 5.3,
  fill: { color: COLORS.CARD_BG },
  line: { color: COLORS.ACCENT, width: 1 }
});

slide12.addText("Storage Optimization", {
  x: 9.1,
  y: 1.6,
  w: 3.3,
  h: 0.4,
  fontSize: 15,
  bold: true,
  color: COLORS.PRIMARY,
  fontFace: "Arial"
});

slide12.addText([
  { text: "• Storage Quota Limits: ", options: { bold: true } },
  { text: "Monitors storage metrics to prevent drive space exhaustion.\n\n" },
  { text: "• Media Type Distribution: ", options: { bold: true } },
  { text: "Categorizes storage usage into Images, Documents, Videos, Audio.\n\n" },
  { text: "• Orphaned File Cleanup: ", options: { bold: true } },
  { text: "Ensures DB records and physical file storage remain synchronized." }
], {
  x: 9.1,
  y: 2.2,
  w: 3.3,
  h: 4.3,
  fontSize: 12,
  color: COLORS.DARK_TEXT,
  fontFace: "Arial"
});

// -------------------------------------------------------------
// SLIDE 13: Step-by-Step Implementation Flow
// -------------------------------------------------------------
let slide13 = pptx.addSlide();
addHeader(slide13, "Step-by-Step System Implementation Flow", "Sequence of operational flow tracing user request to AI output & UI state update");

const flowSteps = [
  { step: "Step 1: User Request", text: "User performs an action (e.g., uploads file, types chatbot command 'open dashboard')." },
  { step: "Step 2: React SPA Dispatch", text: "React component invokes Axios API client with JWT bearer token header attached." },
  { step: "Step 3: Controller Processing", text: "ASP.NET Core REST Controller parses DTO, checks model state, and calls service." },
  { step: "Step 4: Service & AI Execution", text: "Service performs DB queries via EF Core or runs NLP intent recognition on chatbot prompt." },
  { step: "Step 5: Database & File Storage", text: "File stored in `wwwroot/Uploads`; database state updated in MySQL tables." },
  { step: "Step 6: UI Render & Route", text: "Response returned to React; SPA updates state, shows toast notification, or redirects." }
];

flowSteps.forEach((fs, idx) => {
  const yPos = 1.4 + idx * 0.95;

  slide13.addShape("roundRect", {
    x: 0.6,
    y: yPos,
    w: 12,
    h: 0.8,
    fill: { color: idx % 2 === 0 ? "EFF6FF" : "F8FAFC" },
    line: { color: COLORS.ACCENT, width: 1 }
  });

  slide13.addText(fs.step, {
    x: 0.8,
    y: yPos + 0.2,
    w: 3.2,
    h: 0.4,
    fontSize: 13,
    bold: true,
    color: COLORS.PRIMARY,
    fontFace: "Arial"
  });

  slide13.addText(fs.text, {
    x: 4.1,
    y: yPos + 0.2,
    w: 8.3,
    h: 0.4,
    fontSize: 12,
    color: COLORS.DARK_TEXT,
    fontFace: "Arial"
  });
});

// -------------------------------------------------------------
// SLIDE 14: System Features & Demonstration
// -------------------------------------------------------------
let slide14 = pptx.addSlide();
addHeader(slide14, "Key Demonstrated Features Summary", "Summary of completed system deliverables and capabilities");

const demoList = [
  [
    { text: "Feature Domain", options: { bold: true, fill: COLORS.PRIMARY, color: COLORS.WHITE } },
    { text: "Implemented Capabilities & Highlights", options: { bold: true, fill: COLORS.PRIMARY, color: COLORS.WHITE } },
    { text: "Validation Status", options: { bold: true, fill: COLORS.PRIMARY, color: COLORS.WHITE } }
  ],
  [
    { text: "Asset Management", options: { bold: true } },
    { text: "Upload, preview, download, multi-version tracking, batch delete, file tagging", options: {} },
    { text: "Fully Functional", options: { color: COLORS.SUCCESS, bold: true } }
  ],
  [
    { text: "Security & Auth", options: { bold: true } },
    { text: "JWT token authentication, BCrypt hashing, role permissions, protected streaming", options: {} },
    { text: "Fully Functional", options: { color: COLORS.SUCCESS, bold: true } }
  ],
  [
    { text: "Taxonomy System", options: { bold: true } },
    { text: "Hierarchical folders, category manager, tag assignment matrix", options: {} },
    { text: "Fully Functional", options: { color: COLORS.SUCCESS, bold: true } }
  ],
  [
    { text: "AI Assistant Engine", options: { bold: true } },
    { text: "NLP intent recognition navigation, domain FAQ responder, OpenAI LLM integration", options: {} },
    { text: "Fully Functional", options: { color: COLORS.SUCCESS, bold: true } }
  ],
  [
    { text: "Analytics & Logs", options: { bold: true } },
    { text: "Dashboard metrics, Chart.js storage charts, activity & audit log trails", options: {} },
    { text: "Fully Functional", options: { color: COLORS.SUCCESS, bold: true } }
  ]
];

slide14.addTable(demoList, {
  x: 0.6,
  y: 1.4,
  w: 12,
  h: 5.2,
  colW: [2.5, 7.0, 2.5],
  border: { pt: 1, color: COLORS.BORDER },
  fontSize: 11,
  color: COLORS.DARK_TEXT,
  fontFace: "Arial"
});

// -------------------------------------------------------------
// SLIDE 15: Conclusion & Future Scope
// -------------------------------------------------------------
let slide15 = pptx.addSlide();
slide15.background = { color: COLORS.NAVY };

slide15.addText("Conclusion & Future Enhancement Roadmap", {
  x: 0.8,
  y: 0.8,
  w: 11.4,
  h: 0.6,
  fontSize: 24,
  bold: true,
  color: COLORS.WHITE,
  fontFace: "Arial"
});

slide15.addShape("roundRect", {
  x: 0.8,
  y: 1.6,
  w: 5.6,
  h: 4.8,
  fill: { color: "1E293B" },
  line: { color: COLORS.ACCENT, width: 1 }
});

slide15.addText("Project Conclusion", {
  x: 1.0,
  y: 1.8,
  w: 5.2,
  h: 0.4,
  fontSize: 16,
  bold: true,
  color: "93C5FD",
  fontFace: "Arial"
});

slide15.addText([
  { text: "• Successful Implementation: ", options: { bold: true, color: COLORS.WHITE } },
  { text: "Built a robust, enterprise-grade Digital Asset Management System using ASP.NET Core 9.0, React 19, and MySQL.\n\n", options: { color: "CBD5E1" } },
  { text: "• AI Integration: ", options: { bold: true, color: COLORS.WHITE } },
  { text: "Seamlessly combined NLP intent parsing and LLM intelligence for automated app navigation and user guidance.\n\n", options: { color: "CBD5E1" } },
  { text: "• High Security & Governance: ", options: { bold: true, color: COLORS.WHITE } },
  { text: "Delivered multi-version tracking, RBAC access control, JWT streaming security, and activity audit logging.", options: { color: "CBD5E1" } }
], {
  x: 1.0,
  y: 2.3,
  w: 5.2,
  h: 3.9,
  fontSize: 12,
  fontFace: "Arial"
});

slide15.addShape("roundRect", {
  x: 6.8,
  y: 1.6,
  w: 5.6,
  h: 4.8,
  fill: { color: "1E293B" },
  line: { color: COLORS.SUCCESS, width: 1 }
});

slide15.addText("Future Scope & Enhancements", {
  x: 7.0,
  y: 1.8,
  w: 5.2,
  h: 0.4,
  fontSize: 16,
  bold: true,
  color: "6EE7B7",
  fontFace: "Arial"
});

slide15.addText([
  { text: "• AI Auto-Tagging & Optical Recognition: ", options: { bold: true, color: COLORS.WHITE } },
  { text: "Integrate computer vision models (YOLO / Azure Computer Vision) for automatic image tagging.\n\n", options: { color: "CBD5E1" } },
  { text: "• Cloud S3 / Azure Blob Storage: ", options: { bold: true, color: COLORS.WHITE } },
  { text: "Extend local physical file server to AWS S3 or Azure Blob for multi-region CDN delivery.\n\n", options: { color: "CBD5E1" } },
  { text: "• Real-Time Collaboration: ", options: { bold: true, color: COLORS.WHITE } },
  { text: "Incorporate SignalR web sockets for live co-editing, notification toasts, and comments.", options: { color: "CBD5E1" } }
], {
  x: 7.0,
  y: 2.3,
  w: 5.2,
  h: 3.9,
  fontSize: 12,
  fontFace: "Arial"
});

// Output file path
const outputPath = path.join(__dirname, "..", "DAMS_Project_Presentation.pptx");
pptx.writeFile({ fileName: outputPath }).then((filename) => {
  console.log(`PowerPoint Presentation generated successfully: ${filename}`);
}).catch(err => {
  console.error("Error generating presentation:", err);
});
