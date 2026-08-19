# AI-Powered Digital Asset Management System (DAMS)
## Internship Project Architecture & Implementation Guide Report

**Department of Information Technology**  
*Karpagam College of Engineering (2025–2026)*  
**Project ID:** FSJ28-INTERN-DAMS  

---

## 1. Executive Summary & Project Concept

### 1.1 Project Overview
The Digital Asset Management System (DAMS) is an enterprise web application engineered to solve critical challenges in corporate content storage, file version control, media asset sharing, and compliance auditing. Modern enterprises process vast volumes of digital content—marketing graphics, brand guidelines, legal contracts, executive media—often scattered across fragmented cloud drives without unified metadata tagging or access governance.

DAMS establishes a secure, centralized digital vault. Built with a scalable 6-layer architecture, it enforces Role-Based Access Control (RBAC), multi-version file history tracking, hierarchical folder structures, dynamic category color-coding, and real-time storage analytics dashboards.

### 1.2 AI Integration Concept
The platform incorporates an Intelligent AI Virtual Assistant & Router Engine. Combining a high-speed zero-latency Natural Language Intent Parser with OpenAI's GPT-4o-mini API, the assistant interprets spoken or typed user commands (e.g., *'open dashboard'*, *'how do I upload my resume?'*). It executes immediate single-page application (SPA) client routing, answers system operating questions, and logs all chat interactions into MySQL for compliance audit trails.

---

## 2. Key Modules Deconstruction

| Module Name | Core Functional Features | Architectural Scope |
| :--- | :--- | :--- |
| **1. Auth & RBAC** | JWT Token Generation, BCrypt Password Hashing, Password Reset Tokens, Admin/User Role Permissions. | `AuthController`, `UserService`, `JwtService`, `Login.jsx`, `ProtectedRoute.jsx` |
| **2. Asset & Versioning** | Multi-file upload, MIME validation, metadata extraction, version history (v1.0, v1.1), stream downloads. | `AssetsController`, `AssetVersionsController`, `AssetService`, `wwwroot/Uploads` |
| **3. Taxonomy System** | Hierarchical folder trees, category manager, tag taxonomy, Asset-Tag junction matrix, instant search. | `FoldersController`, `CategoriesController`, `TagsController`, `Categories.jsx` |
| **4. Collaboration & Shares** | Granular user asset sharing, restricted access lists, personal favorites bookmarks, comments feed. | `AssetSharesController`, `FavoritesController`, `CommentsController`, `SharedAssets.jsx` |
| **5. Analytics & AI Router** | Real-time storage KPI dashboard, Chart.js graphs, activity & audit logs, NLP Intent Router, OpenAI Chatbot. | `DashboardController`, `ChatbotController`, `AuditLogsController`, `Dashboard.jsx` |

---

## 3. Six-Layer Technical Stack Architecture

1. **Frontend Layer:** React 19 SPA with React Router v7, Material-UI, Bootstrap 5, Chart.js, and Axios API client.
2. **Controller Layer:** ASP.NET Core 9.0 RESTful Controllers exposing OpenAPI/Swagger endpoints with JWT Authorization attributes.
3. **Service Layer:** Scoped dependency injection services (`AssetService`, `AuthService`, `ChatbotService`, `DashboardService`).
4. **Security Layer:** JWT Bearer validation, BCrypt password hashing, and token-in-query handlers for protected media streaming.
5. **AI Assistant Layer:** Hybrid Natural Language Intent Parsing engine combined with OpenAI GPT-4o-mini API completion engine.
6. **Data Storage Layer:** MySQL relational database managed via EF Core 9.0 and local static file storage in `wwwroot/Uploads`.

---

## 4. Database Schema & Entity Model

| Database Entity | Attributes & Key Fields | Relationships & Foreign Keys |
| :--- | :--- | :--- |
| **Users & Roles** | `UserId` (PK), `FullName`, `Username`, `Email`, `PasswordHash`, `IsActive` | Many-to-Many via `UserRoles` (`UserId`, `RoleId`) |
| **Assets & Versions** | `AssetId` (PK), `Title`, `FilePath`, `FileSize`, `FileType`, `VersionNumber` | FK to Users (`UserId`), FK to Categories, Folders |
| **Categories & Tags** | `CategoryId` (PK), `TagId` (PK), `Name`, `Description`, `ColorCode` | Many-to-Many via `AssetTags` (`AssetId`, `TagId`) |
| **Shares & Favorites** | `ShareId` (PK), `SharedByUserId`, `SharedWithUserId`, `PermissionLevel` | FK to Assets & Users; Favorites (`UserId`, `AssetId`) |
| **Logs & ChatHistory** | `LogId` (PK), `Action`, `Timestamp`, `Message`, `Response`, `NavigateUrl` | FK to Users (`UserId`) tracking system activities and chat history |

---

## 5. AI / ML Feature Specification

### 5.1 Natural Language Intent Parser & Router
The `ChatbotService` evaluates incoming user messages against pre-compiled intent rules. When a match is detected (e.g., *'open dashboard'*, *'show categories'*, *'navigate to activity logs'*), the engine immediately constructs a response containing a `NavigateUrl` property.

The React client receives this payload and dispatches seamless SPA routing via React Router without page reloads, achieving zero-latency interactive navigation.

### 5.2 OpenAI GPT-4o-mini Integration
When user prompts exceed direct intent rules, the system invokes OpenAI's `gpt-4o-mini` endpoint with a DAMS-tailored system prompt. All prompt-response interactions are persisted in the `ChatHistories` database table for auditing and analysis.

---

## 6. Step-by-Step System Implementation Flow

* **Step 1: User Request:** User interacts with React SPA UI (uploads document, requests report, or submits AI prompt).
* **Step 2: React SPA Dispatch:** React event handler builds Form/JSON payload and executes Axios HTTP request with JWT Bearer header.
* **Step 3: Controller Routing:** ASP.NET Core REST Controller validates DTO models, verifies claims, and routes request to service layer.
* **Step 4: Service Execution:** Service calculates file MIME types, processes password hashing, EF Core queries, or AI intent recognition.
* **Step 5: Database & File Storage:** EF Core 9.0 commits entity updates to MySQL while physical file binaries are written to `wwwroot/Uploads`.
* **Step 6: UI Render & Route:** API returns HTTP JSON response. React updates application state, renders charts, and routes views.

---

## 7. Verification & Testing Strategy

The system underwent end-to-end testing across:
- **Backend API Endpoints:** Verified using Swagger/OpenAPI documentation.
- **EF Core Database Migrations:** Validated through relational integrity tests on MySQL.
- **Security Protocols:** JWT authorization header validation and token authentication.
- **User Interface:** Tested frontend responsiveness, navigation flows, and interactive widgets.

---

## 8. Conclusion & Deliverables

The AI-Powered Digital Asset Management System has been fully designed, implemented, and verified according to the FSJ28 Internship Projects Implementation Guide.

### Key Deliverables:
* **PowerPoint Presentation:** Saved in workspace as `DAMS_Project_Presentation.pptx`
* **Markdown Project Report:** Saved in workspace as `DAMS_Project_Report.md` (this document)
* **Word Document Report:** Saved in workspace as `DAMS_Project_Report.docx`
