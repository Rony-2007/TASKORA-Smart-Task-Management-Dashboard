# TASKORA — Smart Task Management Dashboard

A fast, privacy-first, 100% browser-only personal productivity workspace built with React, TypeScript, Vite, and Tailwind CSS.

**Live Demo:** [https://taskora-smart-task-management-dashb-mu.vercel.app/](https://taskora-smart-task-management-dashb-mu.vercel.app/)

---

## Overview

TASKORA is designed to organize daily priorities, track deadlines without timezone drift, inspect progress across a visual monthly calendar, and surface personal productivity metrics—all directly in the browser with zero external servers, databases, or accounts required.

---

## Key Features

### 1. Overview Workspace
- **Dynamic Header & KPI Summary:** Displays your local date, time-of-day greeting, and four real-time metric cards (**Total Tasks**, **Completed** with completion percentage bar, **Pending** today and upcoming, and **Overdue** with quick filtering and one-click `"Reschedule to Today"`).
- **Actionable Queues:** Dedicated **Overdue Queue**, **Today's Focus**, and **Coming Up Next** lists with instant completion toggles, inline note expansion, editing, deletion, and rescheduling.
- **Weekly Momentum & Category Workload:** Visualizes daily completions across the current week alongside category completion progress bars.

### 2. Full Task & Category Management
- **Task Modal:** Create and edit tasks with inline validation, detailed notes, local due date (`YYYY-MM-DD`), optional time (`HH:mm`), quick schedule presets (`Today`, `Tomorrow`, `Next Week`), priority (`High`, `Medium`, `Low`), and category selection.
- **Custom Categories:** Pre-seeded with `Work`, `Personal`, `Health`, `Learning`, and `Finance`. Create custom categories with a curated color palette (`Indigo`, `Emerald`, `Amber`, `Rose`, `Sky`, `Violet`) or delete categories with safe task reassignment.
- **Non-Blocking Feedback:** Custom in-app confirmation dialogs for bulk actions and a **5-second Undo Toast** whenever a task is deleted.

### 3. Multi-Dimensional Search, Filtering & Sorting (`All Tasks`)
- **Instant Search:** Filters across task titles and descriptions in real time.
- **Status Tabs:** `All`, `Pending`, `Completed`, and dynamically derived `Overdue` tabs with live matching counts.
- **Date, Category & Priority Filters:** Filter by `All Dates`, `Today`, `Next 7 Days`, `Overdue`, `Past Dates`, or a `Custom Date` picker, combine with multi-select category chips and priority filters, and sort by Due Date, Priority, Recently Created, or Alphabetical order.

### 4. Interactive Productivity Calendar (`Calendar`)
- **Monthly Grid with SVG Progress Rings:** Every day cell displays an SVG circular progress ring, `completed / total` ratio, semantic color coding (Emerald when 100% complete, Indigo in progress, Rose when past tasks remain overdue), and compact task previews.
- **Day Agenda Inspector:** Select any date to inspect its daily completion bar, manage scheduled tasks, or create a new task pre-filled for that date.

### 5. Custom SVG Analytics (`Analytics`)
- **Headline Metrics:** Tracks overall completion rate, current consecutive-day productivity streak, on-time completion rate, and tasks completed this week.
- **Interactive Activity Bar Chart:** Toggle between **7-day** and **14-day** views comparing Completed, Pending, and Overdue tasks per day with hover/focus detail readouts.
- **Breakdowns:** Ranked category completion bars and priority workload distribution across completed vs. pending states.

### 6. Browser-Local Persistence & Data Portability
- **Fresh Start by Default:** Every new user launches into a clean, empty workspace (`0` tasks) ready for immediate planning, with a one-click **Load Sample Tasks** option on the Overview empty state (or inside **Data & Backup**) if you want to explore demo data.
- **Versioned Storage (`taskora_data_v1`):** Safely validates and persists tasks, categories, and user preferences (Light/Dark theme and active view) in `localStorage`.
- **JSON Backup & Maintenance:** Export your workspace to a `.json` file, import backups in `merge` or `replace` mode, clear completed tasks, restore sample data, or wipe all tasks cleanly.

---

## Tech Stack

- **Framework:** React 19 + TypeScript
- **Build Tool:** Vite 8
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite` with class-based dark mode)
- **Icons & Micro-interactions:** `lucide-react` & `motion`
- **Typography:** Plus Jakarta Sans & JetBrains Mono (`tabular-nums`)

---

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `N` | Open the **Create New Task** modal |
| `/` | Jump to **All Tasks** and focus the search bar |
| `Escape` | Close active modals or confirmation dialogs |
| `Enter` | Submit active forms |

---

## Project Structure

```text
├── index.html                  # App entry, Google Fonts, and initial theme script
├── metadata.json               # Application metadata
├── package.json                # Dependencies and scripts
├── tsconfig.json               # TypeScript configuration
├── vite.config.ts              # Vite + Tailwind v4 configuration
└── src/
    ├── App.tsx                 # Root state, localStorage sync, shortcuts, and routing
    ├── index.css               # Tailwind v4 setup, dark variant, and micro-animations
    ├── main.tsx                # React root mount
    ├── types/
    │   └── taskora.ts          # Strongly typed Task, Category, Filter, and Store models
    ├── utils/
    │   ├── analytics.ts        # Streak, on-time rate, daily activity, and breakdown math
    │   ├── date.ts             # Timezone-safe local YYYY-MM-DD calendar utilities
    │   └── storage.ts          # localStorage validation, sample data, and JSON import/export
    └── components/
        ├── AllTasksView.tsx    # Search, multi-filter toolbar, sorting, and task list
        ├── AnalyticsView.tsx   # KPI metrics, 7D/14D SVG chart, and distribution bars
        ├── CalendarView.tsx    # Monthly grid with SVG progress rings & Day Agenda panel
        ├── CategoryManagerModal.tsx # Create/delete categories with safe task reassignment
        ├── ConfirmDialog.tsx   # Accessible in-app confirmation modal
        ├── DataManagementModal.tsx  # JSON export/import and workspace reset controls
        ├── MobileNav.tsx       # Responsive mobile header, drawer, and bottom tab bar
        ├── OverviewView.tsx    # Home dashboard, KPIs, queues, and weekly momentum
        ├── Sidebar.tsx         # Desktop 240px navigation sidebar
        ├── TaskModal.tsx       # Create/edit task modal with inline category creation
        ├── TaskRow.tsx         # Interactive task card with animated checkbox
        └── Toast.tsx           # Notification stack with 5-second Undo Toast
```

---

## Getting Started

### Prerequisites
- Node.js 20+ and `npm`

### Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:3000`.

3. **Type-check & build for production:**
   ```bash
   npm run lint
   npm run build
   ```

4. **Preview the production build locally:**
   ```bash
   npm run preview
   ```

### Deployment (Vercel)

Because TASKORA is a 100% static client-side React + Vite application, it deploys directly to Vercel with zero environment variables required:
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Install Command:** `npm install`

---

## Privacy & Timezone Safety

- **Zero Backend Calls:** All task data lives exclusively in your browser's `localStorage`.
- **Local Clock Comparisons:** Deadlines are stored as local `YYYY-MM-DD` calendar strings and compared against your local clock—preventing UTC off-by-one-day shifts—while overdue status is derived dynamically rather than hardcoded.
