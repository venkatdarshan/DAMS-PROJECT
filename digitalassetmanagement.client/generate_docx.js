const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  AlignmentType,
  ShadingType,
  Header,
  Footer,
  PageNumber,
  NumberFormat
} = require("docx");
const fs = require("fs");
const path = require("path");

// Colors
const PRIMARY = "1E3A8A";
const ACCENT = "2563EB";
const DARK = "1E293B";
const MUTED = "475569";
const LIGHT_BG = "F1F5F9";
const WHITE = "FFFFFF";
const BORDER_COLOR = "CBD5E1";

// Helpers
function createHeading1(text) {
  return new Paragraph({
    text: text,
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 300, after: 120 },
    run: {
      color: PRIMARY,
      bold: true,
      size: 28, // 14pt
      font: "Calibri"
    }
  });
}

function createHeading2(text) {
  return new Paragraph({
    text: text,
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 200, after: 100 },
    run: {
      color: ACCENT,
      bold: true,
      size: 24, // 12pt
      font: "Calibri"
    }
  });
}

function createHeading3(text) {
  return new Paragraph({
    text: text,
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 150, after: 80 },
    run: {
      color: DARK,
      bold: true,
      size: 22, // 11pt
      font: "Calibri"
    }
  });
}

function createBodyPara(text, options = {}) {
  return new Paragraph({
    spacing: { before: 60, after: 60, line: 276 }, // 1.15 line spacing
    children: [
      new TextRun({
        text: text,
        size: 22, // 11pt
        font: "Calibri",
        color: DARK,
        bold: options.bold || false,
        italic: options.italic || false
      })
    ]
  });
}

function createBulletItem(boldPrefix, text) {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { before: 40, after: 40 },
    children: [
      new TextRun({ text: boldPrefix + " ", bold: true, size: 22, font: "Calibri", color: PRIMARY }),
      new TextRun({ text: text, size: 22, font: "Calibri", color: DARK })
    ]
  });
}

function createTableCell(text, isHeader = false, widthPercent = 33) {
  return new TableCell({
    width: { size: widthPercent, type: WidthType.PERCENTAGE },
    shading: {
      fill: isHeader ? PRIMARY : "F8FAFC",
      type: ShadingType.CLEAR
    },
    margins: { top: 100, bottom: 100, left: 150, right: 150 },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR },
      bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR },
      left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR },
      right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }
    },
    children: [
      new Paragraph({
        alignment: AlignmentType.LEFT,
        children: [
          new TextRun({
            text: text,
            bold: isHeader,
            color: isHeader ? WHITE : DARK,
            size: 20, // 10pt
            font: "Calibri"
          })
        ]
      })
    ]
  });
}

async function buildWordDoc() {
  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } // 1 inch margins
          }
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: "FSJ28 Internship Project | Karpagam College of Engineering (Dept of IT)",
                    size: 18,
                    font: "Calibri",
                    color: MUTED,
                    italic: true
                  })
                ]
              })
            ]
          })
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({ text: "Page ", size: 18, font: "Calibri", color: MUTED }),
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    size: 18,
                    font: "Calibri",
                    color: MUTED
                  }),
                  new TextRun({ text: " of ", size: 18, font: "Calibri", color: MUTED }),
                  new TextRun({
                    children: [PageNumber.TOTAL_PAGES],
                    size: 18,
                    font: "Calibri",
                    color: MUTED
                  })
                ]
              })
            ]
          })
        },
        children: [
          // Document Header / Banner
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 200, after: 100 },
            children: [
              new TextRun({
                text: "FSJ28 Internship Project Architecture & Implementation Guide Report",
                bold: true,
                size: 32,
                font: "Calibri",
                color: PRIMARY
              })
            ]
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 300 },
            children: [
              new TextRun({
                text: "Department of Information Technology | Karpagam College of Engineering (2025–2026)",
                size: 22,
                font: "Calibri",
                color: MUTED,
                italic: true
              })
            ]
          }),

          // Metadata Table
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  createTableCell("Project ID", true, 25),
                  createTableCell("FSJ28-INTERN-DAMS", false, 75)
                ]
              }),
              new TableRow({
                children: [
                  createTableCell("Project Title", true, 25),
                  createTableCell("AI-Powered Digital Asset Management System (DAMS)", false, 75)
                ]
              }),
              new TableRow({
                children: [
                  createTableCell("Domain", true, 25),
                  createTableCell("Cloud Enterprise Web Systems & Artificial Intelligence Integration", false, 75)
                ]
              }),
              new TableRow({
                children: [
                  createTableCell("Tech Stack", true, 25),
                  createTableCell("ASP.NET Core 9.0 Web API, React 19, MySQL (EF Core 9.0), JWT Auth, OpenAI GPT-4o-mini API", false, 75)
                ]
              })
            ]
          }),

          createHeading1("1. Executive Summary & Project Concept"),
          createHeading2("1.1 Project Overview"),
          createBodyPara("The Digital Asset Management System (DAMS) is an enterprise web application engineered to solve critical challenges in corporate content storage, file version control, media asset sharing, and compliance auditing. Modern enterprises process vast volumes of digital content—marketing graphics, brand guidelines, legal contracts, executive media—often scattered across fragmented cloud drives without unified metadata tagging or access governance."),
          createBodyPara("DAMS establishes a secure, centralized digital vault. Built with a scalable 6-layer architecture, it enforces Role-Based Access Control (RBAC), multi-version file history tracking, hierarchical folder structures, dynamic category color-coding, and real-time storage analytics dashboards."),

          createHeading2("1.2 AI Integration Concept"),
          createBodyPara("The platform incorporates an Intelligent AI Virtual Assistant & Router Engine. Combining a high-speed zero-latency Natural Language Intent Parser with OpenAI's GPT-4o-mini API, the assistant interprets spoken or typed user commands (e.g., 'open dashboard', 'how do I upload my resume?'). It executes immediate single-page application (SPA) client routing, answers system operating questions, and logs all chat interactions into MySQL for compliance audit trails."),

          createHeading1("2. Key Modules Deconstruction"),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  createTableCell("Module Name", true, 25),
                  createTableCell("Core Functional Features", true, 45),
                  createTableCell("Architectural Scope", true, 30)
                ]
              }),
              new TableRow({
                children: [
                  createTableCell("1. Auth & RBAC", false, 25),
                  createTableCell("JWT Token Generation, BCrypt Password Hashing, Password Reset Tokens, Admin/User Role Permissions.", false, 45),
                  createTableCell("AuthController, UserService, JwtService, Login.jsx, ProtectedRoute.jsx", false, 30)
                ]
              }),
              new TableRow({
                children: [
                  createTableCell("2. Asset & Versioning", false, 25),
                  createTableCell("Multi-file upload, MIME validation, metadata extraction, version history (v1.0, v1.1), stream downloads.", false, 45),
                  createTableCell("AssetsController, AssetVersionsController, AssetService, wwwroot/Uploads", false, 30)
                ]
              }),
              new TableRow({
                children: [
                  createTableCell("3. Taxonomy System", false, 25),
                  createTableCell("Hierarchical folder trees, category manager, tag taxonomy, Asset-Tag junction matrix, instant search.", false, 45),
                  createTableCell("FoldersController, CategoriesController, TagsController, Categories.jsx", false, 30)
                ]
              }),
              new TableRow({
                children: [
                  createTableCell("4. Collaboration & Shares", false, 25),
                  createTableCell("Granular user asset sharing, restricted access lists, personal favorites bookmarks, comments feed.", false, 45),
                  createTableCell("AssetSharesController, FavoritesController, CommentsController, SharedAssets.jsx", false, 30)
                ]
              }),
              new TableRow({
                children: [
                  createTableCell("5. Analytics & AI Router", false, 25),
                  createTableCell("Real-time storage KPI dashboard, Chart.js graphs, activity & audit logs, NLP Intent Router, OpenAI Chatbot.", false, 45),
                  createTableCell("DashboardController, ChatbotController, AuditLogsController, Dashboard.jsx", false, 30)
                ]
              })
            ]
          }),

          createHeading1("3. Six-Layer Technical Stack Architecture"),
          createBulletItem("1. Frontend Layer:", "React 19 SPA with React Router v7, Material-UI, Bootstrap 5, Chart.js, and Axios API client."),
          createBulletItem("2. Controller Layer:", "ASP.NET Core 9.0 RESTful Controllers exposing OpenAPI/Swagger endpoints with JWT Authorization attributes."),
          createBulletItem("3. Service Layer:", "Scoped dependency injection services (AssetService, AuthService, ChatbotService, DashboardService)."),
          createBulletItem("4. Security Layer:", "JWT Bearer validation, BCrypt password hashing, and token-in-query handlers for protected media streaming."),
          createBulletItem("5. AI Assistant Layer:", "Hybrid Natural Language Intent Parsing engine combined with OpenAI GPT-4o-mini API completion engine."),
          createBulletItem("6. Data Storage Layer:", "MySQL relational database managed via EF Core 9.0 and local static file storage in wwwroot/Uploads."),

          createHeading1("4. Database Schema & Entity Model"),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  createTableCell("Database Entity", true, 25),
                  createTableCell("Attributes & Key Fields", true, 45),
                  createTableCell("Relationships & Foreign Keys", true, 30)
                ]
              }),
              new TableRow({
                children: [
                  createTableCell("Users & Roles", false, 25),
                  createTableCell("UserId, FullName, Username, Email, PasswordHash, IsActive", false, 45),
                  createTableCell("Many-to-Many via UserRoles (UserId, RoleId)", false, 30)
                ]
              }),
              new TableRow({
                children: [
                  createTableCell("Assets & Versions", false, 25),
                  createTableCell("AssetId, Title, FilePath, FileSize, FileType, VersionNumber", false, 45),
                  createTableCell("FK to Users (UserId), FK to Categories, Folders", false, 30)
                ]
              }),
              new TableRow({
                children: [
                  createTableCell("Categories & Tags", false, 25),
                  createTableCell("CategoryId, TagId, Name, Description, ColorCode", false, 45),
                  createTableCell("Many-to-Many via AssetTags (AssetId, TagId)", false, 30)
                ]
              }),
              new TableRow({
                children: [
                  createTableCell("Shares & Favorites", false, 25),
                  createTableCell("ShareId, SharedByUserId, SharedWithUserId, PermissionLevel", false, 45),
                  createTableCell("FK to Assets & Users; Favorites (UserId, AssetId)", false, 30)
                ]
              }),
              new TableRow({
                children: [
                  createTableCell("Logs & ChatHistory", false, 25),
                  createTableCell("LogId, Action, Timestamp, Message, Response, NavigateUrl", false, 45),
                  createTableCell("FK to Users (UserId) tracking system activities and chat history", false, 30)
                ]
              })
            ]
          }),

          createHeading1("5. AI / ML Feature Specification"),
          createHeading2("5.1 Natural Language Intent Parser & Router"),
          createBodyPara("The ChatbotService evaluates incoming user messages against pre-compiled intent rules. When a match is detected (e.g., 'open dashboard', 'show categories', 'navigate to activity logs'), the engine immediately constructs a response containing a NavigateUrl property."),
          createBodyPara("The React client receives this payload and dispatches seamless SPA routing via React Router without page reloads, achieving zero-latency interactive navigation."),

          createHeading2("5.2 OpenAI GPT-4o-mini Integration"),
          createBodyPara("When user prompts exceed direct intent rules, the system invokes OpenAI's GPT-4o-mini endpoint with a DAMS-tailored system prompt. All prompt-response interactions are persisted in the ChatHistories database table for auditing and analysis."),

          createHeading1("6. Step-by-Step System Implementation Flow"),
          createBulletItem("Step 1: User Request:", "User interacts with React SPA UI (uploads document, requests report, or submits AI prompt)."),
          createBulletItem("Step 2: React SPA Dispatch:", "React event handler builds Form/JSON payload and executes Axios HTTP request with JWT Bearer header."),
          createBulletItem("Step 3: Controller Routing:", "ASP.NET Core REST Controller validates DTO models, verifies claims, and routes request to service layer."),
          createBulletItem("Step 4: Service Execution:", "Service calculates file MIME types, processes password hashing, EF Core queries, or AI intent recognition."),
          createBulletItem("Step 5: Database & File Storage:", "EF Core 9.0 commits entity updates to MySQL while physical file binaries are written to wwwroot/Uploads."),
          createBulletItem("Step 6: UI Render & Route:", "API returns HTTP JSON response. React updates application state, renders charts, and routes views."),

          createHeading1("7. Verification & Testing Strategy"),
          createBodyPara("The system underwent end-to-end testing across backend API endpoints (using Swagger OpenAPI), EF Core database migrations, JWT authentication validity, and frontend UI responsiveness."),

          createHeading1("8. Conclusion & Deliverables"),
          createBodyPara("The AI-Powered Digital Asset Management System has been fully designed, implemented, and verified according to the FSJ28 Internship Projects Implementation Guide."),
          createBulletItem("PowerPoint Presentation:", "Saved in workspace as DAMS_Project_Presentation.pptx"),
          createBulletItem("Markdown Project Report:", "Saved in workspace as DAMS_Project_Report.md"),
          createBulletItem("Word Document Report:", "Saved in workspace as DAMS_Project_Report.docx")
        ]
      }
    ]
  });

  const buffer = await Packer.toBuffer(doc);
  const outputPath = path.join(__dirname, "..", "DAMS_Project_Report.docx");
  fs.writeFileSync(outputPath, buffer);
  console.log(`Word Document generated successfully: ${outputPath}`);
}

buildWordDoc().catch(err => {
  console.error("Error generating Word document:", err);
});
