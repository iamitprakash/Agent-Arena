# 🤖 Agent Arena // AI Micro-Society Simulator

An interactive, dark-neon 2D simulation playground where autonomous AI agents live, seek resources, trade inventories, and spread rumors. As the **Deity**, you can intervene in real-time by spawning resources, setting fires, striking lightning, or whispering thoughts directly into the agents' minds.

## 🎥 Demonstration Video & Screenshot

### Live Grid & Interventions
![Agent Arena Gameplay Recording](docs/demo.webp)

### Dashboard Overview
![Agent Arena Dashboard Layout](docs/screenshot.png)

---

## 🌟 Core Features

- **Autonomous Agent State Machines**: 4 unique agents (*Aero*, *Terra*, *Aqua*, *Ignis*) wander the grid seeking to fulfill their biological needs (energy, hydration, social satisfaction).
- **Intelligent Pathfinding**: Agents utilize a custom BFS pathfinder to navigate resource hubs while actively routing around fire hazards.
- **Local Dialogue & Trading Engine**: When agents meet, they pause to converse, trade resources (e.g., trading wood for gold), and exchange memories/rumors.
- **Deity Intervention Tools**:
  - **Lightning Bolt**: Strike a tile to shock agent energy levels and ignite a fire.
  - **Ignite Fire**: Create obstacles and hazards.
  - **Spawn Gold / Water**: Manifest new resource mines or water ponds.
  - **Rumor Whisperer**: Ingress custom thoughts directly into an agent's memory bank.
- **Procedural Sound Engine**: High-fidelity retro-synth sound effects synthesized dynamically using the browser's **Web Audio API** (zero heavy audio files required!).
- **Premium Glassmorphic Dashboard**: A responsive dark-mode cockpit featuring interactive inspector cards, system log outputs, and scrolling chat transcripts.

---

## 🎮 How to Play

### 1. Launch & Speed Control
- Click the **PLAY SIMULATION** button in the top control bar to start the clock ticks.
- Use the **SPEED** dropdown to switch between **0.5x** (slow exploration), **1.0x** (normal), and **2.0x** (fast-forward).
- Toggle sound effects on or off using the **SOUND** button.

### 2. Inspecting Agent Minds
- Click on any active agent badge in the grid (e.g., `⚡` for Aero, `⛏️` for Terra).
- The right-hand **Agent Inspector** sidebar will open:
  - View real-time needs (Energy, Hydration, Social).
  - Check inventory (Gold coins and Wood stocks).
  - Read their active thought state and their **Memory Log** (contains personal milestones and rumors they've heard from others).

### 3. Exercising Deity Interventions
- Select any tool from the **Deity Intervention Deck** on the left.
- Click a cell on the 16x16 grid:
  - **Lightning Bolt**: Strikes the grid with a white flash and crash sound. The tile turns into a burning fire. Any agent on the tile loses energy, becomes "Scared/Shocked", and runs to the nearest house.
  - **Ignite Fire**: Sets the selected grassland on fire. Fire ticks down every turn and has a chance to spread to adjacent cells.
  - **Water Bucket**: Extinguishes a fire tile and returns it to grassland.
  - **Spawn Gold / Water**: Places a permanent gold mine or water pond.

### 4. Spreading Rumors
- Locate the **Rumor Whisperer** at the bottom left.
- Select an agent from the dropdown list.
- Type any custom rumor (e.g., *"The gold mine is haunted!"* or *"The rain is coming"*).
- Click **Whisper Thought**. The target agent's thoughts will instantly alert, and the rumor enters their memory bank.
- **Watch the Spread**: When that agent crosses paths with another, they will engage in a chat session and pass that exact rumor along. You can read the dialogue logs in the **Social Transcripts** tab at the bottom!

---

## 🛠️ Local Installation & Setup

Ensure you have **Node.js** (v20.19.0+ or v22.11.0+) and **npm** installed.

```bash
# 1. Clone the repository
git clone https://github.com/iamitprakash/Agent-Arena.git
cd Agent-Arena

# 2. Install project dependencies
npm install

# 3. Spin up the local development server
npm run dev

# 4. Compile the production bundle
npm run build
```

The dev server will usually spin up on `http://localhost:5173/` (or `http://localhost:5174/` if 5173 is occupied). Open the link in any modern browser!

---

## 📦 Directory Structure

```text
├── docs/                      # Screenshot & Demo WebP assets
├── src/
│   ├── components/
│   │   ├── AgentInspector.jsx # Details side-panel for active agent
│   │   ├── ArenaGrid.jsx      # Custom 16x16 game board
│   │   ├── DeityPanel.jsx     # Deity powers and rumor input
│   │   ├── LogPanel.jsx       # Tabbed system/chat logs
│   │   └── SoundEngine.js     # Web Audio procedural synth oscillator
│   ├── hooks/
│   │   └── useAgentSimulation.js # Game ticks, pathfinding, and AI states
│   ├── App.jsx                # Layout orchestrator
│   ├── index.css              # Glassmorphic design tokens & keyframes
│   └── main.jsx               # React mount root
├── index.html                 # App container with typography imports
├── package.json
└── README.md
```
