# Jira Lab — Local Setup Guide

## 1. About Jira Lab

**Jira Lab** runs 100% locally in your web browser and saves your progress automatically in browser storage (`localStorage`). You do **not** need a backend server, a database, a `.env` file, or any API key to use it.

---

## 2. What You Need First

Before you start, make sure you have these free tools installed on your computer:

- **Node.js** (version 18 or newer — version 20 LTS or 22 LTS is recommended)
- **npm** (this comes automatically when you install Node.js)
- **Git** (to download the project from GitHub, or you can download the ZIP file)

To check if they are installed, open your terminal and run:

```bash
node -v
npm -v
```

If you see version numbers (for example, `v20.19.0` and `10.8.2`), you are ready to go.

---

## 3. How to Run Locally (Step by Step)

**Step 1: Download the project and open its folder**

```bash
git clone <repository-url>
cd jira-lab
```

*(Replace `<repository-url>` with the real GitHub link, and change `jira-lab` if your folder has a different name.)*

**Step 2: Install the project packages**

```bash
npm install
```

**Step 3: Start the local server**

```bash
npm run dev
```

**Step 4: Open Jira Lab in your web browser**

Look at the local link printed in your terminal and open it in Chrome, Edge, Firefox, or Safari:

```text
http://localhost:3000
```

*(Note: This project sets port `3000` in `vite.config.ts`. Standard Vite projects usually use `http://localhost:5173` when no custom port is set.)*

---

## 4. Other Useful Commands

- **Build the final production app** (creates the `dist/` folder):

```bash
npm run build
```

- **Preview the built app locally** (usually at `http://localhost:4173`):

```bash
npm run preview
```

- **Check TypeScript types** (optional):

```bash
npm run lint
```

- **Run unit tests** (optional):

```bash
npm test
```

---

## 5. Common Problems & Easy Fixes

- **The port is already in use:**  
  Start the app on another port instead:

  ```bash
  npm run dev -- --port 3001
  ```

  *(You can also use `--port 5173` or `--port 3000` depending on which port is free.)*

- **`npm install` fails or shows package errors:**  
  Delete the `node_modules` folder (and `package-lock.json` if it exists), then run `npm install` again:

  On **macOS / Linux / Git Bash**:
  ```bash
  rm -rf node_modules package-lock.json
  npm install
  ```

  On **Windows (Command Prompt)**:
  ```cmd
  rmdir /s /q node_modules
  del package-lock.json
  npm install
  ```

- **You want a fresh start with clean demo data:**  
  Click **Reset Demo Data** inside the simulator settings (or use the reset button in the top bar). You can also open your browser's Developer Tools (`F12`) → **Application** → **Local Storage** → clear the saved items for this site and refresh the page.

---

## 6. Tip for Windows Users

All commands in this guide work smoothly in **Git Bash** or **Command Prompt (CMD)** (as well as PowerShell). You do not need any special Windows setup or `.env` file.
