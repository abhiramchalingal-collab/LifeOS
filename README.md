# LifeOS — Personal Productivity Dashboard

A lightweight personal dashboard for tasks, daily habits, focus sessions and expense tracking. Built with React, Vite and Lucide icons.

## Features

- Overview dashboard with task, habit and spending summaries
- Create, complete, edit and delete tasks
- Create, check off and delete daily habits
- Add and delete expenses, with category breakdowns
- Focus timer with start, pause and reset controls
- Analytics for task completion, habits and expenses
- Light and dark themes
- Automatic browser storage using `localStorage`
- JSON backup export and restore from the Settings page

## Requirements

- Node.js 18 or later (Node.js 20 LTS recommended)
- npm

## Run locally

1. Extract the ZIP archive.
2. Open the `lifeos` folder in Visual Studio Code.
3. Open **Terminal → New Terminal**.
4. Install dependencies:

   ```bash
   npm install
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open the local URL printed by Vite, usually `http://localhost:5173`.

## Production build

```bash
npm run build
npm run preview
```

The production files are generated in `dist/`.

## Data and backups

LifeOS stores tasks, habits, expenses and theme preferences in the current browser's local storage. This data stays in that browser profile and is not automatically synced to other devices. Open **Settings** in the sidebar to export a JSON backup or import a previous LifeOS backup. Keep backup files somewhere safe.

Clearing browser data can remove locally stored LifeOS information. Export a backup before clearing site data or moving to another browser/device.

## GitHub

Create a new empty repository on GitHub, then run these commands from the project folder (replace the URL with your repository URL):

```bash
git init
git add .
git commit -m "Initial LifeOS release"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

## License

MIT. See [LICENSE](LICENSE).
