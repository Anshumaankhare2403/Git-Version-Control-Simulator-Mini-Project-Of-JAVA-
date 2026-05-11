<div align="center">

# 🌳 Git & GitHub Visual Learning Simulator
### An Interactive Educational Sandbox for Mastering Version Control

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-F2F4F9?style=for-the-badge&logo=spring-boot)](https://spring.io/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Java](https://img.shields.io/badge/Java-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)](https://java.com/)

*A Full-Stack MCA Mini Project bridging the gap between Git CLI theory and visual understanding.*

[Features](#-features) • [Architecture](#-system-architecture) • [Installation](#-installation-guide) • [Team](#-contributors--team-division)

</div>

---

## 📖 Project Description

Version control is an essential skill, but the command-line interface (CLI) of Git often intimidates beginners. They struggle to visualize the underlying **Directed Acyclic Graph (DAG)** and fear "breaking" real code repositories.

The **Git & GitHub Visual Learning Simulator** solves this by providing a completely safe, **in-memory sandbox environment**. It acts as a hybrid between a realistic Git terminal and a professional visual client (like GitHub Desktop or GitKraken). As you type commands or use the visual dashboard, the system dynamically renders the commit history, branch pointers, and internal file changes in real-time.

---

## ✨ Features

- **🎓 Educational Mode:** Explains exactly what happens internally (Trees, Blobs, Hashes) for every Git action.
- **🖥️ Dual Interface:** Perform actions using realistic terminal bash commands or intuitive GUI panels.
- **📊 Interactive DAG Visualization:** Real-time generation of the commit graph using React Flow.
- **🌿 Advanced Branching & Merging:** Visually simulate complex 3-way merges and detached HEAD states.
- **📱 Fully Responsive UI:** Tailwind-powered mobile layout with sliding drawer menus and adaptive resizing.
- **🧹 Ephemeral In-Memory Storage:** Zero persistent data. Reset the entire simulated repository instantly without polluting your local filesystem.

---

## 🛠 Tech Stack

### Frontend
- **React.js (Vite):** Core UI framework.
- **Tailwind CSS:** Responsive, GitHub-inspired dark mode styling.
- **React Flow:** Advanced node-based DAG graph rendering engine.
- **Framer Motion:** Smooth UI transitions and animated overlays.
- **Axios:** REST API consumption.

### Backend
- **Java 17 & Spring Boot 3.x:** Core server architecture and REST controllers.
- **In-Memory Collections:** `ArrayList` and `HashMap` simulating the Git objects database.
- **Maven:** Dependency and build management.

---

## 🏗 System Architecture

The application utilizes a decoupled Client-Server architecture:

1. **In-Memory Engine (Backend):** Instead of writing physical files to `.git/objects`, the Spring Boot server maintains ephemeral state maps. When the server restarts, the sandbox is completely wiped clean.
2. **DAG Traversal Engine:** The backend computes parent-child commit lineages and 3-way merge ancestors.
3. **Synchronization (Frontend):** Whether an action is triggered via the React Terminal or a GUI Button, the state is synchronized universally.

### 🧠 Core Git Concepts Implemented
* **Commit Graph:** Modeled precisely as a Directed Acyclic Graph (DAG) avoiding circular dependencies.
* **Branch Pointers:** Branches are accurately represented as lightweight, movable text pointers, not duplicate folders.
* **Snapshotting vs Delta:** The simulator's file diff viewer explains how Git tracks complete snapshots over incremental deltas.

---

## 📸 Screenshots

| Dashboard & Terminal | Commit Graph Visualization |
| :---: | :---: |
| *(Placeholder: Add `dashboard.png` here)* | *(Placeholder: Add `graph.png` here)* |
| **Branch Management** | **Merge Workflow Simulation** |
| *(Placeholder: Add `branching.png` here)* | *(Placeholder: Add `merge.png` here)* |

---

## 🚀 Installation Guide

### Prerequisites
- **Node.js** (v18+)
- **Java JDK 17**
- **Maven** (optional, wrapper included)

### 1. Backend Setup (Spring Boot)
Open a terminal and navigate to the backend directory:
```bash
cd backend
# Windows
./mvnw.cmd spring-boot:run
# Mac/Linux
./mvnw spring-boot:run
```
*The backend will run on `http://localhost:8080`*

### 2. Frontend Setup (React)
Open a separate terminal and navigate to the frontend directory:
```bash
cd frontend
npm install
npm run dev
```
*The frontend will run on `http://localhost:5175`*

---

## 🌐 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/repo/init` | Initializes the empty collections and `main` branch. |
| `POST` | `/api/repo/reset` | Wipes the entire in-memory JVM heap state. |
| `GET`  | `/api/history` | Fetches the chronological commit array for graph generation. |
| `POST` | `/api/commit` | Creates a snapshot and advances the HEAD pointer. |
| `POST` | `/api/branch/create`| Generates a new branch pointer at current HEAD. |
| `POST` | `/api/branch/merge` | Generates a merge commit linking two historical DAG nodes. |

---

## 👥 Contributors & Team Division

This MCA mini project was collaboratively built by a team of two, ensuring a strict separation of concerns across the full stack.

### 👨‍💻 Member 1: Anshumaan Khare
**Role:** Backend Architect & Git Engine Developer
- Designed the Spring Boot REST API architecture.
- Engineered the custom In-Memory Git Simulation logic.
- Implemented complex algorithms for Commit Lineage, Branch pointers, and 3-Way Merging.
- Built the Terminal Command Parser engine and repository tracking system.

### 👩‍💻 Member 2: Sakshi Raj
**Role:** Frontend Architect & UI/UX Designer
- Built the entire React.js Frontend and responsive Tailwind CSS layout.
- Engineered the complex React Flow DAG Visualization system.
- Implemented Framer Motion animations and interactive educational modules.
- Solved dynamic branch node coloring and mobile layout responsiveness.

*Both members jointly worked on system integration, QA testing, Git concept research, and documentation/presentation prep.*

---

## 🎯 Learning Outcomes & Challenges
- **React Rendering Lifecycles:** Overcame severe React Flow rendering bugs (Graph collapsing to 0 height) by enforcing strict flexbox boundary rules.
- **Error Handling:** Implemented a global React Error Boundary to capture JavaScript `undefined` crashes elegantly instead of presenting white screens.
- **Algorithmic Modeling:** Successfully simulated complex graph theory (DAGs) using simple Java Collections without relying on actual filesystem I/O operations.

---

## 📄 License
This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgements
Special thanks to our professors and guides for their support throughout this academic endeavor, and to the open-source community behind React Flow and Spring Boot.
