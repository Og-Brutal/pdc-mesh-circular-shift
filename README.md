# Mesh Circular Shift Visualizer

Interactive web application that simulates and visualizes circular q-shift on a 2D mesh topology.

## 🔗 Live Deployment

**Live URL:** [Deployed on Vercel](https://mesh-shift-visualizer.vercel.app) *(update after deployment)*

## 📋 Features

- **Input Controls:** Set p (4–64, perfect squares) and q (1 to p−1) with validation
- **Mesh Grid Visualization:** SVG-based √p × √p grid with color-coded node data
- **Step-by-Step Animation:** Stage 1 (row shift) → Stage 2 (column shift) with directional arrows
- **Before/After State:** Clear display of initial, post-row-shift, and final states
- **Complexity Panel:** Real-time analysis comparing Mesh vs Ring step counts
- **Verification:** Automatic correctness check of the final permutation

## 🧮 Algorithm

A circular q-shift on p nodes maps node i's data to node (i + q) mod p.

On a √p × √p mesh, this is decomposed into:
1. **Row Shift:** Each node shifts within its row by `q mod √p` positions
2. **Column Shift:** Each node shifts within its column by `⌊q/√p⌋` positions (with carry adjustment)

**Complexity:** Mesh steps = `(q mod √p) + ⌊q/√p⌋` vs Ring steps = `min(q, p−q)`

## 🚀 Running Locally

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build
```

## 📁 Project Structure

```
mesh-shift-visualizer/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── MeshGrid.jsx       ← Grid rendering + animation
│   │   ├── MeshGrid.css
│   │   ├── ControlPanel.jsx   ← User inputs + validation
│   │   ├── ControlPanel.css
│   │   ├── ComplexityPanel.jsx ← Analysis panel + bar chart
│   │   └── ComplexityPanel.css
│   ├── utils/
│   │   └── shiftLogic.js      ← Pure shift algorithm (testable)
│   ├── App.jsx
│   ├── App.css
│   ├── index.js
│   ├── index.css
│   └── main.jsx
├── index.html
├── README.md
├── package.json
└── vite.config.js
```

## 🛠️ Tech Stack

- **React** (Vite) — Component-based UI
- **Vanilla CSS** — Custom dark theme with glassmorphism
- **SVG** — Grid rendering and shift arrows
- **Vercel** — Deployment platform

## 📊 Deployment Instructions

1. Push code to GitHub (public repo)
2. Go to [vercel.com](https://vercel.com)
3. Import your GitHub repository
4. Vercel auto-detects Vite → click **Deploy**
5. Copy the live URL

## Author

PDC Assignment — Parallel & Distributed Computing
