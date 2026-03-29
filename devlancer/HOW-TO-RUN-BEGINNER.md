# How to Run DevLancer — Complete Beginner Guide

This guide assumes you have never run a full-stack project before. We will use **three things**: a **database**, a **backend server**, and a **frontend app**. Each runs in its own place.

---

## What You Need Installed on Your Computer

| What | Why | How to check |
|------|-----|--------------|
| **MySQL** | Stores all data (users, tasks, etc.) | Open **Command Prompt** or **PowerShell**, type `mysql --version`. If you see a version number, it’s installed. If you see “not recognized”, install MySQL first. |
| **Java 17+** | Runs the backend | In Command Prompt type `java -version`. You should see something like “17” or “21”. |
| **Maven** | Builds and runs the Java backend | Type `mvn -version`. You should see a version. |
| **Node.js** | Runs the frontend | Type `node -version`. You should see v18 or v20. (Node installs **npm** too.) |

**Where to type these:**  
- On Windows: press **Win + R**, type `cmd`, press Enter. You get a black/white window — that’s **Command Prompt**.  
- Or: open **PowerShell** (search “PowerShell” in Start menu).

If anything is missing, install it from:
- MySQL: https://dev.mysql.com/downloads/installer/
- Java: https://adoptium.net/ (choose JDK 17 or 21)
- Maven: https://maven.apache.org/download.cgi (or use the one that comes with your IDE)
- Node.js: https://nodejs.org/ (LTS version)

---

## The Three “Apps” You Will Run

1. **MySQL** — the database (often already running as a Windows service, or you start it from MySQL Workbench / Services).
2. **Backend** — runs in a **terminal** (Command Prompt or PowerShell) with the command `mvn spring-boot:run` from the **backend** folder.
3. **Frontend** — runs in **another terminal** with `npm run dev` from the **frontend** folder. You then open a **browser** and go to http://localhost:5173.

So: **two terminals** (one for backend, one for frontend) and **one browser**. The database is either already running or you start it once.

---

## Step-by-Step: Where to Do What

### STEP 0: Open Your Project Folder

- In **File Explorer**, go to:  
  `C:\Users\varun.damerla\OneDrive - Rugged Monitoring\Desktop\FYP\devlancer`  
- You should see folders: **backend**, **frontend**, **database**, **docs**.

---

### STEP 1: Make Sure MySQL Is Running and Create the Database

**What app to use:**  
- **Option A:** **Command Prompt** or **PowerShell** (same place you checked `mysql --version`).  
- **Option B:** **MySQL Workbench** or **MySQL Command Line Client** if you installed them.

**Where you run:** In that terminal (or MySQL client).

**What to do:**

1. Open **Command Prompt** or **PowerShell** (Win + R → `cmd` or search “PowerShell”).
2. Type (replace `root` and password if your MySQL user is different):
   ```bash
   mysql -u root -p
   ```
3. Press Enter. It will ask for your **MySQL password**. Type it (you won’t see it) and press Enter.
4. You should see a prompt like `mysql>`.
5. Type:
   ```sql
   CREATE DATABASE devlancer;
   ```
6. Press Enter. Then type:
   ```sql
   exit;
   ```
7. Press Enter. You’re back to the normal command line.

**If MySQL is not installed or “mysql” is not recognized:** Install MySQL from the link above and make sure “Add to PATH” is selected, or use MySQL Workbench to create a database named **devlancer**.

---

### STEP 2: Set Your MySQL Password in the Backend Config

**What app to use:** A **text editor** or **Cursor/VS Code**.

**Where:** Open this file in the project:

- **Path:**  
  `devlancer\backend\src\main\resources\application.properties`

**What to do:**  
Find these two lines:

```properties
spring.datasource.username=root
spring.datasource.password=root
```

Change **password** to the same password you use to log in to MySQL. Save the file.

---

### STEP 3: Run the Backend (First Terminal)

**What app to use:** **Command Prompt** or **PowerShell** (your first terminal window).

**Where you run:** You must be **inside the backend folder** of the project.

1. Open **Command Prompt** or **PowerShell**.
2. Go to the backend folder. Type exactly (you can copy-paste):
   ```bash
   cd "C:\Users\varun.damerla\OneDrive - Rugged Monitoring\Desktop\FYP\devlancer\backend"
   ```
3. Press Enter.
4. Now run the backend:
   ```bash
   mvn spring-boot:run
   ```
5. Press Enter.

**What happens:**  
- The first time it will download many Java libraries (can take a few minutes).  
- At the end you should see something like: **“Started DevlancerApplication”**.  
- That means the backend is running. **Leave this window open.** Do not close it.  
- The backend is now serving at: **http://localhost:8080** (you don’t need to open this in the browser for normal use).

**If you see errors:**  
- “Could not connect to database” → MySQL is not running or username/password in `application.properties` is wrong.  
- “mvn is not recognized” → Maven is not installed or not in PATH.

---

### STEP 4: Run the Frontend (Second Terminal)

**What app to use:** A **second** **Command Prompt** or **PowerShell** window (new window, don’t close the first one).

**Where you run:** You must be **inside the frontend folder** of the project.

1. Open a **new** Command Prompt or PowerShell (so you now have two terminals: one running the backend, one free).
2. Go to the frontend folder:
   ```bash
   cd "C:\Users\varun.damerla\OneDrive - Rugged Monitoring\Desktop\FYP\devlancer\frontend"
   ```
3. Install frontend dependencies (only needed once, or after pulling new code):
   ```bash
   npm install
   ```
4. Press Enter. Wait until it finishes.
5. Start the frontend:
   ```bash
   npm run dev
   ```
6. Press Enter.

**What happens:**  
- You’ll see something like: **“Local: http://localhost:5173”**.  
- **Leave this window open too.**  
- The frontend (the website you see) is now running.

**If you see errors:**  
- “npm is not recognized” → Node.js is not installed or not in PATH. Install Node.js from the link above.

---

### STEP 5: Open the App in Your Browser

**What app to use:** Any **web browser** (Chrome, Edge, Firefox).

**Where:** In the address bar of the browser.

1. Open **Chrome** (or Edge, Firefox).
2. In the address bar type:
   ```
   http://localhost:5173
   ```
3. Press Enter.

You should see the **DevLancer** landing page.

**To log in with demo data:**  
- Email: **eve@dev.com**  
- Password: **password123**  

(Other demo users are in the main README.)

---

## Quick Picture: What Runs Where

```
┌─────────────────────────────────────────────────────────────────┐
│  TERMINAL 1 (Command Prompt / PowerShell)                       │
│  Folder: devlancer\backend                                       │
│  Command: mvn spring-boot:run                                    │
│  → Backend server runs here. Leave this window OPEN.             │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  TERMINAL 2 (Another Command Prompt / PowerShell)               │
│  Folder: devlancer\frontend                                      │
│  Commands: npm install   (once)   then   npm run dev             │
│  → Frontend runs here. Leave this window OPEN.                   │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  BROWSER (Chrome / Edge / Firefox)                              │
│  Address: http://localhost:5173                                  │
│  → This is the app you actually use.                              │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  MYSQL (runs in background or via MySQL Workbench)              │
│  Database name: devlancer                                        │
│  → Stores all data. Usually already running as a service.        │
└─────────────────────────────────────────────────────────────────┘
```

---

## Summary Table: “Which App?” and “Where to Run?”

| Step | Which app / where | What you do |
|------|-------------------|-------------|
| Check/install MySQL, Java, Maven, Node | **Command Prompt** or **PowerShell** | Type `mysql --version`, `java -version`, `mvn -version`, `node -version` |
| Create database | **Command Prompt** or **MySQL Workbench** | `mysql -u root -p` then `CREATE DATABASE devlancer;` |
| Set DB password | **Cursor / VS Code / Notepad** | Edit `backend\src\main\resources\application.properties` |
| Run backend | **Terminal 1** — go to `devlancer\backend` | `mvn spring-boot:run` |
| Run frontend | **Terminal 2** — go to `devlancer\frontend` | `npm install` then `npm run dev` |
| Use the app | **Browser** | Open **http://localhost:5173** |

---

## Stopping the App

- To stop the **backend:** In the first terminal, press **Ctrl + C**.  
- To stop the **frontend:** In the second terminal, press **Ctrl + C**.  
- Closing the browser tab does not stop the servers. You must use Ctrl + C in the two terminals to stop them.

---

## Running Again Next Time

1. Start **MySQL** (if it’s not set to start with Windows).  
2. **Terminal 1** → `cd ...\devlancer\backend` → `mvn spring-boot:run`.  
3. **Terminal 2** → `cd ...\devlancer\frontend` → `npm run dev`.  
4. **Browser** → http://localhost:5173.

You don’t need to run `npm install` again unless you added new dependencies or got a new copy of the project.
