# 🧭 Pathfinding Algorithm Simulator (React)

An interactive **web-based pathfinding visualizer** built with **React + Vite** that demonstrates how classic pathfinding algorithms explore a grid to find the shortest path.

This simulator visually compares **BFS**, **Dijkstra’s Algorithm**, and **A\*** by animating:
- the **frontier (open set)**,
- the **visited nodes (closed set)**,
- and the **final shortest path**.

---

## 🎯 Project Objective

The goal of this project is to help students **understand pathfinding algorithms visually**, rather than only through theory. By interacting with the grid and watching the algorithms run step-by-step, users can clearly see:

- how nodes are explored,
- how heuristics guide the search (A\*),
- and how different algorithms behave under the same conditions.

This project satisfies the **Pathfinding Algorithm Simulator** option in the course project list.

---

## ✨ Features

- 🧩 **Interactive Grid**
  - Place **Start**, **End**, **Walls**, and **Weighted Terrain**
  - Click or drag to draw obstacles (mouse + touch/pointer)
- ⚙️ **Algorithms**
  - **Dijkstra’s Algorithm** (uniform-cost search)
  - **A\*** with Manhattan/Octile heuristic
  - **BFS** (breadth-first search for unweighted grids)
- ↔️ **Movement Modes**
  - 4-direction movement
  - Optional **diagonal movement** toggle
- 🧱 **Maze Generation**
  - Recursive backtracking maze
  - Prim’s maze
- 🎞️ **Step-by-Step Animation**
  - 🟣 Frontier (open set)
  - 🔵 Visited nodes (closed set)
  - 🟡 Final shortest path
- 🌊 **Frontier Shrink Effect**
  - Frontier nodes fade back to empty if not chosen
  - Creates a moving “wave” visualization
- 🕹️ **Controls**
  - Run / Stop
  - Clear Path (keeps walls)
  - Clear Walls (keeps path)
  - Clear Weights
  - Full Reset
- 💾 **Scenario Persistence + Sharing**
  - Auto-save grid/settings to `localStorage`
  - Export scenario as JSON
- ⏱️ **Speed Control**
  - Adjust animation speed in milliseconds
- 📊 **Live Stats**
  - Nodes visited
  - Path length
  - Current algorithm status
- ♿ **Accessibility Enhancements**
  - Keyboard editing (arrow keys + Enter/Space)
  - ARIA grid/gridcell labels
  - Focus-visible active cell
- 📱 **Responsive Layout**
  - Instruction panel stacks above grid on small screens

---

## 🧠 Algorithms Explained

### 🔹 Dijkstra’s Algorithm
- Explores nodes in order of **minimum distance from the start**
- Guarantees the shortest path
- Does **not** use a heuristic
- Often explores many unnecessary nodes

### 🔹 A\* Algorithm
- Uses:
  ```
  f(n) = g(n) + h(n)
  ```
  where:
  - `g(n)` = distance from start
  - `h(n)` = Manhattan distance to the goal
- More **efficient and directed** than Dijkstra
- Typically visits fewer nodes

The simulator supports:
- 4-direction movement or optional diagonal movement
- Uniform costs plus weighted cells (higher traversal cost)

### 🔹 Breadth-First Search (BFS)
- Explores nodes level-by-level from the start
- Guarantees the shortest path on unweighted grids
- Useful baseline for comparing informed search (A\*) vs uninformed search

---

## 🎮 How to Use the Simulator

1. **Choose a Tool**
   - Start, End, Wall, or Erase
2. **Edit the Grid**
   - Click to place items
   - Drag to draw or erase walls
3. **Select an Algorithm**
   - **BFS** for unweighted grids
   - **Dijkstra/A\*** when weighted cells are present
4. **Adjust Speed**
   - Use the slider for slower or faster animations
5. **Click Run**
   - Use **Run** for one algorithm
   - Use **Run All** to run BFS, Dijkstra, and A\* on the same unchanged setup
6. **Analyze the Result**
   - Compare visited nodes and path length in the right-side run history

💡 Tip: Build a maze and run **all three algorithms** to clearly compare exploration behavior.

---

## ✅ What This Simulator Proves

This project demonstrates three key outcomes:

1. **Correctness on unweighted grids**  
   BFS, Dijkstra, and A\* all return an optimal (shortest) path when one exists.
2. **Search-efficiency differences**  
   A\* typically visits fewer nodes than BFS/Dijkstra because the heuristic guides it toward the goal.
3. **Failure case handling**  
   When the goal is blocked, the simulator reports that no path exists instead of returning an invalid path.

---

## 📋 Requirement Mapping

This project satisfies the assignment instructions as follows:

- **“Develop a simulation tool for pathfinding algorithms like Dijkstra and A*”**  
  The simulator includes **Dijkstra’s Algorithm** and **A\*** (plus BFS as an additional comparison baseline).
- **“Allow users to set start and end points on a grid”**  
  Users can place and move **Start** and **End** nodes directly on the interactive grid.
- **“Visualize the pathfinding process”**  
  The app animates the **frontier**, **visited nodes**, and **final path** with live stats.
- **“Deliver documentation explaining how each algorithm works and how to use the tool”**  
  This README includes algorithm explanations, usage steps, controls, and demo guidance.

---

## 🎤 Demo Script (2-3 Minutes)

1. Start with an open grid and run **BFS**.
2. Clear path, run **Dijkstra** on the same grid.
3. Clear path, run **A\*** on the same grid.
4. Point to **Visited** and **Path length** stats.
5. Add walls to form a maze and repeat Step 1-3.
6. Conclude: same optimal path length, different search effort.

---

## 🛠️ Tech Stack

- **React** (UI & state management)
- **Vite** (fast development server)
- **JavaScript (ES6+)**
- **HTML / CSS**
- No external algorithm libraries — all logic implemented manually
- **Vitest + React Testing Library** for tests

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v16+ recommended)
- npm

### Installation

```bash
npm install
```

### Run the App

```bash
npm run dev
```

Then open the local URL shown in the terminal (usually):

```
http://localhost:5173
```

### Run tests

```bash
npm test
```

---

## 📂 Project Structure

```
src/
 ├─ App.jsx                       # App layout and composition
 ├─ App.module.css                # Component-scoped styles
 ├─ components/                   # UI pieces (controls, legend, help, grid)
 ├─ hooks/usePathfindingSimulator.js
 ├─ pathfinding/                  # Algorithms + grid utilities
 ├─ test/setup.js                 # Test setup
 └─ main.jsx                      # React entry point
```

---

## 🧪 Validation

Run the quality checks used for this project:

```bash
npm run lint
npm run test:run
npm run build
```

---

## 📌 Future Improvements

- More algorithms (DFS, Greedy Best-First, Bidirectional Search)
- Step-by-step manual mode (next/prev event controls)
- Better performance on very large grids (binary heap / web worker)
- Scenario gallery with shareable links

---

## ⚠️ Current Limitations

- BFS is included for comparison and does not optimize weighted cost
- No backend persistence yet (state is browser-local only)
- Best suited for teaching/demo scale, not very large grids

---

## 👨‍🎓 Course Context

**Course Topic:** Algorithms / Data Structures  
**Project Type:** Pathfinding Algorithm Simulator  
**Contribution:** 15% of final grade

This project emphasizes **visual learning**, **algorithm analysis**, and **comparative evaluation**.

---
