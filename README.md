# LuminaLibrary - Premium Library Management System

A high-performance, client-side library management platform utilizing IndexedDB for persistence.

## Features
- **Modern Dashboard**: Real-time analytics using Chart.js.
- **Inventory Management**: Full CRUD operations for books with ISBN validation.
- **Borrowing System**: Atomic transactions for borrowing and returning books.
- **Offline Capable**: All data is stored locally in the browser's IndexedDB.
- **Data Portability**: Export library data to JSON for backups.
- **Premium UI**: Responsive design with CSS Grid/Flexbox and Lucide icons.

## Tech Stack
- **JavaScript**: ES2024+
- **Database**: Dexie.js
- **Visualization**: Chart.js
- **Icons**: Lucide
- **Styling**: Vanilla CSS3

## Getting Started
> [!IMPORTANT]
> Because this application uses ES Modules (`type="module"`), it **MUST** be served via a local web server. Opening `index.html` directly as a file (C:/... or /Users/...) will result in CORS errors and the logic will not load.

### To Run Locally:
1. Open your terminal in the `library-app` directory.
2. Run one of the following commands:
   - `npx serve .` (Recommended)
   - `python -m http.server`
3. Open the URL provided (usually `http://localhost:3000` or `http://localhost:8000`).

## Project Structure
- `index.html`: Main shell and SPA entry point.
- `css/`: Styling layers (Layout & Components).
- `js/`: Core logic.
    - `db.js`: Database configuration.
    - `modules/`: Functional logic (Books, Borrows, Dashboard).
    - `utils/`: UI and data helpers.
