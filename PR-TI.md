# TASKRY — Product Requirements & Technical Implementation Specification

## 1. Project Overview

Build a modern, minimalist, privacy-focused weekly task management application named **Taskry**.

Taskry is inspired by the concept and functionality of WeekToDo:

/.reference/concept/weektodo-main

However, Taskry must be implemented as a modern web-based Progressive Web Application (PWA), not a desktop application.

### Product Philosophy

- Minimalist and distraction-free.
- Privacy-focused.
- Offline-capable.
- No conventional database.
- JSON file-based persistent storage.
- Easy deployment to Vercel.
- Installable as a PWA.
- Responsive across desktop, tablet, and mobile.

## 2. Technology Stack

Use:

- Next.js with App Router.
- TypeScript (strict mode).
- Tailwind CSS.
- shadcn/ui.
- Lucide React.
- dnd-kit for drag and drop.
- Zod for schema validation.
- GitHub Contents API for persistent JSON storage.
- IndexedDB for offline cache and pending synchronization.
- Web App Manifest.
- Service Worker for PWA functionality.
- Vercel for deployment.

Use compatible stable package versions.

## 3. Core Architecture

Implement a lightweight JSON-based application without a conventional database.

### Primary Storage

GitHub repository acts as the persistent JSON file storage.

Example repository structure:

taskry-data/  
data/  
tasks.json  
[README.md](http://README.md)

The repository should be private.

The application must read and update the JSON file dynamically using GitHub Contents API.

### Storage Rules

- GitHub JSON is the canonical source of truth.
- The browser must never access GitHub using a privileged token.
- All GitHub operations must go through protected Next.js API routes.
- Do not write persistent data to the Vercel runtime filesystem.
- Do not introduce PostgreSQL, MySQL, MongoDB, Redis, Prisma, or other database infrastructure.

### Environment Variables

Configure:

GITHUB_TOKEN=  
GITHUB_OWNER=  
GITHUB_REPO=  
GITHUB_BRANCH=main  
GITHUB_DATA_FILE=data/tasks.json

TASKRY_ACCESS_PASSWORD=  
TASKRY_SESSION_SECRET=

All secrets must remain server-side.

Never expose secrets through NEXT_PUBLIC environment variables.

## 4. JSON Data Structure

Create a versioned JSON document.

Example:

{  
"schemaVersion": 1,  
"metadata": {  
"createdAt": "ISO_DATE",  
"updatedAt": "ISO_DATE"  
},  
"settings": {  
"theme": "system",  
"weekStartsOn": 1,  
"timeFormat": "24h"  
},  
"lists": [],  
"tasks": []  
}

### Task Model

Each task should support:

- id
- title
- description
- date
- startTime
- endTime
- priority
- color
- completed
- listId
- subtasks
- recurringRule
- position
- createdAt
- updatedAt

### Task List Model

- id
- name
- color
- icon
- position
- createdAt
- updatedAt

### Subtask Model

- id
- title
- completed
- position
- createdAt
- updatedAt

Use ISO 8601 timestamps and stable unique identifiers.

Validate every document using Zod before saving or importing.

## 5. API Architecture

Implement protected Next.js Route Handlers.

Suggested endpoints:

GET /api/tasks

- Read the latest JSON file from GitHub.
- Return the parsed task document.
- Include the current GitHub file SHA for concurrency control.

PUT /api/tasks

- Validate the incoming document.
- Retrieve or validate the current file SHA.
- Update the JSON file through GitHub Contents API.
- Create a Git commit containing the updated JSON.
- Return the updated document and new SHA.

POST /api/auth/login

- Validate the application access password.
- Create a secure session.

POST /api/auth/logout

- Clear the session.

GET /api/auth/session

- Check whether the current browser session is authenticated.

Protect all data endpoints with server-validated sessions.

Use secure, HttpOnly, SameSite cookies and appropriate production security settings.

Do not expose the GitHub token or session secret to the client.

## 6. Data Synchronization

This is an important part of the architecture.

Implement a reliable synchronization mechanism.

### Autosave

- Automatically save task modifications.
- Debounce rapid changes to avoid excessive GitHub commits.
- Display saving, saved, offline, and error states.
- Avoid creating commits when data has not changed.

### Concurrency Control

GitHub Contents API uses file SHA when updating an existing file.

Implement:

- SHA-based optimistic concurrency control.
- Conflict detection.
- Handling of HTTP 409 conflicts.
- Refetching the latest document.
- Safe reconciliation or explicit conflict notification.
- Protection against silently overwriting newer changes.

Never blindly retry a failed update using an outdated SHA.

### Offline Support

IndexedDB must be used as a local cache and pending-operation queue.

When offline:

- Users can view previously synchronized tasks.
- Users can create and edit tasks.
- Changes must remain locally available.
- Pending changes must be marked as unsynchronized.
- Synchronization should resume when connectivity returns.

When synchronization fails, never discard pending changes.

The application must clearly communicate synchronization status.

## 7. Authentication

Taskry is initially a single-user personal application.

Implement lightweight access protection without a database.

Requirements:

- Password-based application access.GitHub Contents API
- Password stored only in environment variables.
- Secure server-side validation.
- Signed session cookie.
- Login and logout functionality.
- Rate limiting or brute-force protection appropriate for the deployment.
- No public access to task data or mutation endpoints.

Do not implement multi-user account management in the MVP.

## 8. Core Features

### A. Weekly Planner

- Seven-day weekly planner.
- Monday to Sunday layout.
- Current week navigation.
- Previous and next week.
- Today button.
- Highlight current day.
- Tasks grouped by date.
- Drag and drop between days.
- Add tasks directly from day columns.
- Daily completion indicators.
- Completed and pending task counts.

### B. Task Management

- Create tasks.
- Edit tasks.
- Delete tasks.
- Duplicate tasks.
- Mark completed.
- Priority levels.
- Custom colors.
- Scheduled times.
- Markdown descriptions.
- Due dates.
- Assign custom lists.
- Drag-and-drop ordering.

### C. Subtasks

- Create subtasks.
- Edit and delete subtasks.
- Mark subtasks completed.
- Show completion progress.
- Calculate progress automatically.

### D. Custom Lists

Provide customizable lists such as:

- Personal
- University
- Work
- Projects
- Learning

Users must be able to create, edit, delete, reorder, and customize lists.

### E. Recurring Tasks

Support:

- Daily.
- Weekly.
- Monthly.
- Selected weekdays.
- Custom intervals.

Avoid duplicate recurring occurrences.

### F. Productivity Overview

Display:

- Total tasks.
- Completed tasks.
- Pending tasks.
- Overdue tasks.
- Weekly completion percentage.

### G. Search and Filtering

- Search by title.
- Filter by date.
- Filter by list.
- Filter by priority.
- Filter by status.

## 9. UI/UX Design

Create a distinctive minimalist productivity interface.

Design inspiration:

- WeekToDo.
- Linear.
- Todoist.
- Notion.

Do not directly copy their branding or exact layouts.

### Desktop Layout

Sidebar:

- Taskry logo.
- My Week.
- Today.
- Upcoming.
- All Tasks.
- Completed.
- Custom Lists.
- Settings.

Main content:

- Weekly planner.
- Date range.
- Week navigation.
- Daily columns.
- Task cards.

Task cards:

- Completion checkbox.
- Title.
- Priority.
- Scheduled time.
- Subtask progress.
- List color indicator.

### Responsive Behavior

Desktop:

- Persistent sidebar.
- Seven-day board.

Tablet:

- Collapsible sidebar.
- Horizontally scrollable planner.

Mobile:

- Compact navigation.
- Touch-friendly interactions.
- Single-day or horizontally navigable planner.
- Responsive task editor.
- No viewport-level horizontal overflow.

Support light and dark themes.

## 10. PWA Requirements

- Installable PWA.
- Valid web manifest.
- Application icons.
- Standalone display mode.
- Service Worker.
- Offline application shell.
- Cache static assets.
- Local task access while offline.
- Background synchronization when the application becomes active and connectivity returns.

Do not assume Background Sync is supported in every browser.

Do not cache privileged API responses in a shared Service Worker cache.

## 11. JSON Backup and Restore

Provide independent manual backup functionality.

### Export

- Download the complete application data as JSON.
- Include schema version.
- Include metadata.
- Use a descriptive filename.

### Import

- Select a JSON file.
- Parse and validate using Zod.
- Check schema compatibility.
- Display import confirmation.
- Offer a safe replacement or merge strategy.
- Save the resulting document to GitHub.
- Never overwrite existing data without explicit confirmation.

## 12. Engineering and Reliability

- Strict TypeScript.
- No unnecessary dependencies.
- Modular architecture.
- Reusable UI components.
- Separate business logic from presentation.
- Centralized storage service.
- Centralized validation.
- Proper error handling.
- Loading and empty states.
- Accessible interactions.
- Timezone-safe date handling.
- Stable identifiers.
- Reliable offline synchronization.
- SHA-based concurrency protection.

Suggested modules:

src/  
app/  
api/  
auth/  
tasks/  
settings/  
page.tsx

components/  
layout/  
planner/  
tasks/  
lists/  
settings/

lib/  
github/  
client.ts  
storage.ts  
auth/  
db/  
indexed-db.ts  
sync/  
validations/  
utils/

hooks/  
types/

## 13. Development Workflow

Before implementation:

1. Analyze the WeekToDo reference repository.
2. Identify its essential interaction patterns.
3. Establish Taskry's product requirements.
4. Design the JSON schema.
5. Define the GitHub storage architecture.
6. Define synchronization and conflict handling.
7. Identify security risks.
8. Produce an implementation plan.

Wait for approval before major architectural changes.

After approval:

1. Initialize Next.js.
2. Implement authentication.
3. Implement GitHub JSON storage.
4. Implement IndexedDB cache.
5. Implement synchronization.
6. Build weekly planner.
7. Implement task CRUD.
8. Implement subtasks and custom lists.
9. Implement recurring tasks.
10. Implement JSON import/export.
11. Implement PWA.
12. Implement responsive UI.
13. Run automated tests.
14. Validate production deployment on Vercel.

Do not stop after building a static prototype.

## 14. Acceptance Criteria

Taskry is complete when:

- Users can authenticate.
- Users can create, edit, and delete tasks.
- Changes are persisted to the GitHub JSON file.
- Data survives browser refreshes and application restarts.
- The same data can be accessed from another authenticated device.
- Offline modifications are retained locally.
- Pending changes synchronize when connectivity returns.
- Conflicts do not silently overwrite newer data.
- JSON import/export works.
- PWA installation works.
- Responsive layouts work.
- No external database is required.
- Production deployment succeeds on Vercel.

## 15. Final Goal

Deliver Taskry as a production-ready, minimalist weekly planner.

The application must provide a smooth WeekToDo-inspired experience while using a GitHub-hosted JSON file as its persistent storage layer.

Prioritize simplicity, security, reliability, maintainability, and a lightweight deployment architecture.

Do not introduce unnecessary backend infrastructure or conventional databases.