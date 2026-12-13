# AI Timetable Generator

An automated, constraint-based college timetable scheduling system powered by a **Python Genetic Algorithm** solver, exposed through a **Node.js / Express** backend API and a **React + Tailwind CSS** web interface.

## Key Highlights
- **Zero Hard Conflicts:** Optimizes faculty availability, room allocation, lab durations, and subject slots using fitness scoring, selection, crossover, and mutation.
- **Decoupled Solver Architecture:** Node.js backend spawns the Python optimization engine (`algorithm/timetable_ga.py`) over standard I/O (`stdin`/`stdout` JSON) with zero external Python package dependencies.
- **Interactive Web UI:** Configure departments, courses, faculty, and classrooms, then generate and view conflict-free schedules in real time.

## Tech Stack
- **Optimization Engine:** Python (Standard Library — Genetic Algorithm)
- **Backend:** Node.js, Express.js (`cors`)
- **Frontend:** React, Vite, Tailwind CSS, Lucide React

## Project Structure
```text
AI-Timetable_Generator/
├── algorithm/
│   └── timetable_ga.py          # Genetic Algorithm scheduler (reads JSON stdin, outputs timetable JSON)
├── backend/
│   ├── controllers/
│   │   └── scheduleController.js # Spawns Python solver & handles validation
│   ├── server.js                # Express server (PORT 5000, POST /api/schedule)
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── App.jsx
    │   └── main.jsx
    ├── index.html
    └── package.json
```

## API Endpoint
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/schedule` | Accepts scheduling constraints JSON and returns the optimized timetable with `0` hard conflicts |

## Running Locally

### Prerequisites
- Node.js (v18+)
- Python 3.x (available on `PATH` as `python`)

### 1. Clone the Repository
```bash
git clone https://github.com/heyyitsdhairya/AI-Timetable_Generator.git
cd AI-Timetable_Generator
```

### 2. Start the Backend Server
```bash
cd backend
npm install
node server.js
```
The API server runs on `http://localhost:5000`.

### 3. Start the Frontend
Open a new terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the local Vite URL printed in the terminal (typically `http://localhost:5173`).

## Author
**Dhairya Shah** · [Portfolio](https://heyyitsdhairya.github.io/Portfolio/) · [LinkedIn](https://www.linkedin.com/in/dhairyashah09)
