import { useState, useEffect, useRef, useCallback } from 'react';
import { SoundEngine } from '../components/SoundEngine';

const GRID_SIZE = 16;

// Helper to create the default map grid layout
function createDefaultGrid() {
  const grid = [];
  for (let y = 0; y < GRID_SIZE; y++) {
    const row = [];
    for (let x = 0; x < GRID_SIZE; x++) {
      let type = 'grass';
      
      // Top-Left Water Pond
      if (x >= 2 && x <= 4 && y >= 2 && y <= 4) {
        type = 'water';
      }
      // Top-Right Forest
      else if (x >= 11 && x <= 13 && y >= 2 && y <= 4) {
        type = 'forest';
      }
      // Bottom-Left Gold Mine
      else if (x >= 2 && x <= 4 && y >= 11 && y <= 13) {
        type = 'goldmine';
      }
      // Bottom-Right Houses
      else if ((x === 11 || x === 12) && (y === 11 || y === 12)) {
        type = 'house';
      }
      
      row.push({
        x,
        y,
        type,
        isFire: false,
        fireTicks: 0,
      });
    }
    grid.push(row);
  }
  return grid;
}

// Initial Agent data
const initialAgents = [
  {
    id: 'aero',
    name: 'Aero',
    color: '#00f0ff',
    personality: 'Social Explorer',
    badge: '⚡',
    x: 8,
    y: 8,
    energy: 85,
    hydration: 80,
    gold: 0,
    wood: 0,
    social: 50,
    status: 'Exploring',
    goal: 'socialize',
    targetX: 8,
    targetY: 8,
    memories: [
      'I saw a beautiful shooting star last night.',
      'Whispers say the grid was created by a developer.'
    ],
    talkCooldown: 0,
    talkTicks: 0,
    currentPartnerId: null,
    speechBubble: null,
    bubbleTimer: 0
  },
  {
    id: 'terra',
    name: 'Terra',
    color: '#39ff14',
    personality: 'Determined Miner',
    badge: '⛏️',
    x: 3,
    y: 11,
    energy: 90,
    hydration: 90,
    gold: 3,
    wood: 0,
    social: 40,
    status: 'Mining Gold',
    goal: 'mine_gold',
    targetX: 3,
    targetY: 12,
    memories: [
      'Gold is the only true currency of the Arena.',
      'My pickaxe is starting to wear down.'
    ],
    talkCooldown: 0,
    talkTicks: 0,
    currentPartnerId: null,
    speechBubble: null,
    bubbleTimer: 0
  },
  {
    id: 'aqua',
    name: 'Aqua',
    color: '#0044ff',
    personality: 'Calm Naturalist',
    badge: '🌱',
    x: 3,
    y: 4,
    energy: 80,
    hydration: 100,
    gold: 0,
    wood: 4,
    social: 60,
    status: 'Gathering Wood',
    goal: 'gather_wood',
    targetX: 12,
    targetY: 3,
    memories: [
      'The water pond is exceptionally clear today.',
      'Forest air makes me feel peaceful.'
    ],
    talkCooldown: 0,
    talkTicks: 0,
    currentPartnerId: null,
    speechBubble: null,
    bubbleTimer: 0
  },
  {
    id: 'ignis',
    name: 'Ignis',
    color: '#ff0055',
    personality: 'Impulsive Adventurer',
    badge: '🔥',
    x: 12,
    y: 11,
    energy: 70,
    hydration: 75,
    gold: 1,
    wood: 1,
    social: 30,
    status: 'Resting',
    goal: 'rest',
    targetX: 11,
    targetY: 11,
    memories: [
      'I heard that fire is extremely hot and dangerous.',
      'I want to hoard all the gold before Terra does!'
    ],
    talkCooldown: 0,
    talkTicks: 0,
    currentPartnerId: null,
    speechBubble: null,
    bubbleTimer: 0
  }
];

// BFS pathfinding avoiding fire
function findPath(startX, startY, targetX, targetY, grid) {
  if (startX === targetX && startY === targetY) return [];
  
  const queue = [[startX, startY]];
  const parent = {};
  const visited = new Set();
  visited.add(`${startX},${startY}`);
  
  let found = false;
  
  while (queue.length > 0) {
    const [cx, cy] = queue.shift();
    if (cx === targetX && cy === targetY) {
      found = true;
      break;
    }
    
    // Shuffle directions slightly for organic movement
    const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]].sort(() => Math.random() - 0.5);
    for (const [dx, dy] of dirs) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx >= 0 && nx < GRID_SIZE && ny >= 0 && ny < GRID_SIZE) {
        const key = `${nx},${ny}`;
        const cell = grid[ny][nx];
        // Primary pathfinder: strictly avoid fire
        if (!visited.has(key) && !cell.isFire) {
          visited.add(key);
          parent[key] = [cx, cy];
          queue.push([nx, ny]);
        }
      }
    }
  }
  
  // Secondary pathfinder: if no fire-free path exists, allow stepping on fire (survival)
  if (!found) {
    queue.push([startX, startY]);
    visited.clear();
    visited.add(`${startX},${startY}`);
    while (queue.length > 0) {
      const [cx, cy] = queue.shift();
      if (cx === targetX && cy === targetY) {
        found = true;
        break;
      }
      const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]].sort(() => Math.random() - 0.5);
      for (const [dx, dy] of dirs) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx >= 0 && nx < GRID_SIZE && ny >= 0 && ny < GRID_SIZE) {
          const key = `${nx},${ny}`;
          if (!visited.has(key)) {
            visited.add(key);
            parent[key] = [cx, cy];
            queue.push([nx, ny]);
          }
        }
      }
    }
  }

  if (!found) return null;
  
  const path = [];
  let curr = `${targetX},${targetY}`;
  while (curr) {
    const node = curr.split(',').map(Number);
    if (node[0] === startX && node[1] === startY) break;
    path.push(node);
    const p = parent[curr];
    curr = p ? `${p[0]},${p[1]}` : null;
  }
  return path.reverse();
}

// Find closest tile of a specific type
function findClosestTile(x, y, type, grid) {
  let closest = null;
  let minDist = Infinity;
  for (let gy = 0; gy < GRID_SIZE; gy++) {
    for (let gx = 0; gx < GRID_SIZE; gx++) {
      if (grid[gy][gx].type === type && !grid[gy][gx].isFire) {
        const dist = Math.abs(x - gx) + Math.abs(y - gy); // Manhattan distance
        if (dist < minDist) {
          minDist = dist;
          closest = { x: gx, y: gy };
        }
      }
    }
  }
  return closest;
}

// Local Template-based Dialogue & Trade Engine
function generateDialogue(a1, a2) {
  // Check if they can trade
  let tradeExecuted = false;
  let tradeDetails = '';
  let line1 = '';
  let line2 = '';
  let line3 = '';
  
  // Social/Rumor exchange
  const r1 = a1.memories[Math.floor(Math.random() * a1.memories.length)] || "The weather seems normal today.";
  const r2 = a2.memories[Math.floor(Math.random() * a2.memories.length)] || "The grass looks green.";

  // Trade logic: Aqua wants Gold, Terra wants Wood, Aero wants anything, Ignis wants Gold.
  if (a1.id === 'aqua' && a1.wood >= 2 && a2.gold >= 1) {
    line1 = `Hi ${a2.name}! I have lots of wood from the forests. Would you trade a gold coin for 2 piles of wood?`;
    line2 = `Hello Aqua. Yes, that sounds fair. I need wood to build a fire! Here is 1 gold.`;
    line3 = `Wonderful, thank you! Also, did you hear: "${r1}"?`;
    tradeExecuted = true;
    tradeDetails = 'Aqua traded 2 Wood for 1 Gold with Terra';
  } else if (a1.id === 'terra' && a1.gold >= 2 && a2.wood >= 2) {
    line1 = `Greetings ${a2.name}. I've got plenty of gold from the mines, but I'm freezing. Will you trade 2 wood for 1 gold?`;
    line2 = `Sure Terra! I have plenty of wood. I'll take that gold.`;
    line3 = `Excellent. Stay safe out there. I heard: "${r1}"`;
    tradeExecuted = true;
    tradeDetails = 'Terra traded 1 Gold for 2 Wood with Aqua';
  } else {
    // Normal rumor discussion based on personality
    switch (a1.id) {
      case 'aero':
        line1 = `Hey ${a2.name}! I've been exploring all day. Did you hear that: "${r1}"?`;
        break;
      case 'terra':
        line1 = `Oh, hi ${a2.name}. I've been busy mining. But listen to this rumor: "${r1}"`;
        break;
      case 'aqua':
        line1 = `Greetings ${a2.name}, nature is peaceful today. By the way, have you heard: "${r1}"?`;
        break;
      case 'ignis':
        line1 = `Yo ${a2.name}! Check this out. Someone told me: "${r1}"`;
        break;
      default:
        line1 = `Hello ${a2.name}, did you know: "${r1}"?`;
    }

    switch (a2.id) {
      case 'aero':
        line2 = `Woah! No, I didn't know that. But did you hear: "${r2}"?`;
        break;
      case 'terra':
        line2 = `Hmph, interesting. But I'm more focused on gold. Speaking of which, they say: "${r2}"`;
        break;
      case 'aqua':
        line2 = `That is fascinating. I was thinking about how: "${r2}"`;
        break;
      case 'ignis':
        line2 = `Really? That's crazy! I also heard: "${r2}"`;
        break;
      default:
        line2 = `Interesting. I heard that: "${r2}"`;
    }

    line3 = `Good to share thoughts. Let's keep moving!`;
  }

  return {
    dialogue: [
      { speaker: a1.name, text: line1, color: a1.color },
      { speaker: a2.name, text: line2, color: a2.color },
      { speaker: a1.name, text: line3, color: a1.color }
    ],
    sharedRumorFrom1: r1,
    sharedRumorFrom2: r2,
    tradeExecuted,
    tradeDetails
  };
}

export function useAgentSimulation() {
  const [grid, setGrid] = useState(createDefaultGrid);
  const [agents, setAgents] = useState(initialAgents);
  const [logs, setLogs] = useState([
    { id: 1, time: '00:00', type: 'activity', text: 'Society Simulation initialized. Waiting for ticks.', details: 'Initial agent coordinates loaded.' }
  ]);
  const [activeTool, setActiveTool] = useState('select');
  const [tickSpeed, setTickSpeed] = useState(1000);
  const [isPlaying, setIsPlaying] = useState(false);
  const [lightningStrikes, setLightningStrikes] = useState([]);
  const [selectedAgentId, setSelectedAgentId] = useState(null);
  
  const tickCounter = useRef(0);
  const playStateRef = useRef(isPlaying);
  playStateRef.current = isPlaying;

  // Sound triggers
  const triggerSound = useCallback((type) => {
    if (type === 'click') SoundEngine.playClick();
    if (type === 'social') SoundEngine.playSocial();
    if (type === 'trade') SoundEngine.playTrade();
    if (type === 'lightning') SoundEngine.playLightning();
    if (type === 'alert') SoundEngine.playAlert();
  }, []);

  // Format tick time
  const getFormattedTime = useCallback(() => {
    const mins = Math.floor(tickCounter.current / 60).toString().padStart(2, '0');
    const secs = (tickCounter.current % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  }, []);

  // Deity click action
  const handleCellClick = useCallback((x, y) => {
    if (activeTool === 'select') return;
    
    setGrid(prevGrid => {
      const nextGrid = prevGrid.map(row => row.map(cell => ({ ...cell })));
      const cell = nextGrid[y][x];

      if (activeTool === 'lightning') {
        triggerSound('lightning');
        setLightningStrikes(strikes => [...strikes, { x, y, id: Date.now() }]);
        
        // Zaps tile to fire and reduces nearby agent energy
        cell.isFire = true;
        cell.fireTicks = 5;
        
        setAgents(prevAgents => prevAgents.map(agent => {
          if (agent.x === x && agent.y === y) {
            triggerSound('alert');
            const updatedMemories = [...agent.memories];
            const memoryText = `Struck by lightning at (${x}, ${y})! I was terrified!`;
            if (!updatedMemories.includes(memoryText)) updatedMemories.unshift(memoryText);
            
            return {
              ...agent,
              energy: Math.max(10, agent.energy - 55),
              status: 'Scared / Shocked',
              goal: 'rest',
              memories: updatedMemories.slice(0, 10),
              speechBubble: '⚡ GYAAAH! LIGHTNING! ⚡',
              bubbleTimer: 3
            };
          }
          return agent;
        }));

        setLogs(prevLogs => [
          {
            id: Date.now(),
            time: getFormattedTime(),
            type: 'activity',
            text: `Deity struck grid position (${x}, ${y}) with lightning!`,
            details: `Tile converted to fire. Agents on the tile suffered energy shock.`
          },
          ...prevLogs
        ]);
      }
      else if (activeTool === 'fire') {
        cell.isFire = true;
        cell.fireTicks = 8;
        setLogs(prevLogs => [
          { id: Date.now(), time: getFormattedTime(), type: 'activity', text: `Deity spawned fire at (${x}, ${y}).`, details: 'Tile set to Fire hazard. Pathfinders will route around it.' },
          ...prevLogs
        ]);
      }
      else if (activeTool === 'extinguish') {
        cell.isFire = false;
        cell.fireTicks = 0;
        setLogs(prevLogs => [
          { id: Date.now(), time: getFormattedTime(), type: 'activity', text: `Deity extinguished fire at (${x}, ${y}).`, details: 'Fire hazard removed. Tile returned to normal.' },
          ...prevLogs
        ]);
      }
      else if (activeTool === 'gold') {
        cell.type = 'goldmine';
        cell.isFire = false;
        setLogs(prevLogs => [
          { id: Date.now(), time: getFormattedTime(), type: 'activity', text: `Deity spawned a Gold Mine at (${x}, ${y}).`, details: 'Grass tile converted to Gold Mine resource hub.' },
          ...prevLogs
        ]);
      }
      else if (activeTool === 'water') {
        cell.type = 'water';
        cell.isFire = false;
        setLogs(prevLogs => [
          { id: Date.now(), time: getFormattedTime(), type: 'activity', text: `Deity spawned a Water Pond at (${x}, ${y}).`, details: 'Grass tile converted to Water Pond resource hub.' },
          ...prevLogs
        ]);
      }

      return nextGrid;
    });
  }, [activeTool, getFormattedTime, triggerSound]);

  // Inject rumor
  const whisperRumorToAgent = useCallback((agentId, text) => {
    if (!text.trim()) return;
    setAgents(prevAgents => prevAgents.map(a => {
      if (a.id === agentId) {
        const updatedMemories = [...a.memories];
        const rumor = `Deity whispered: "${text}"`;
        updatedMemories.unshift(rumor);
        return {
          ...a,
          memories: updatedMemories.slice(0, 10),
          speechBubble: '✨ I hear voices in my head... ✨',
          bubbleTimer: 3
        };
      }
      return a;
    }));

    setLogs(prevLogs => [
      {
        id: Date.now(),
        time: getFormattedTime(),
        type: 'activity',
        text: `Whispered rumor to ${agentId.toUpperCase()}`,
        details: `Rumor injected: "${text}"`
      },
      ...prevLogs
    ]);
    triggerSound('click');
  }, [getFormattedTime, triggerSound]);

  // Reset simulation
  const resetSimulation = useCallback(() => {
    tickCounter.current = 0;
    setGrid(createDefaultGrid());
    setAgents(initialAgents);
    setLogs([
      { id: 1, time: '00:00', type: 'activity', text: 'Society Simulation reset successfully.', details: 'All agent values, positions, and grid states reinitialized.' }
    ]);
    setSelectedAgentId(null);
    setIsPlaying(false);
  }, []);

  // Main simulation tick logic
  useEffect(() => {
    let interval = null;
    if (isPlaying) {
      interval = setInterval(() => {
        tickCounter.current += 1;
        const timeStr = getFormattedTime();

        // 1. Resolve fire ticks & spread fire occasionally
        setGrid(prevGrid => {
          let fireCount = 0;
          const nextGrid = prevGrid.map(row => row.map(cell => {
            const nextCell = { ...cell };
            if (nextCell.isFire) {
              nextCell.fireTicks -= 1;
              fireCount++;
              if (nextCell.fireTicks <= 0) {
                nextCell.isFire = false;
              }
            }
            return nextCell;
          }));

          // 15% chance to spread fire to an adjacent tile if there is active fire
          if (fireCount > 0 && Math.random() < 0.15) {
            const fireCells = [];
            for (let y = 0; y < GRID_SIZE; y++) {
              for (let x = 0; x < GRID_SIZE; x++) {
                if (nextGrid[y][x].isFire) fireCells.push({ x, y });
              }
            }
            if (fireCells.length > 0) {
              const src = fireCells[Math.floor(Math.random() * fireCells.length)];
              const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
              const dir = dirs[Math.floor(Math.random() * dirs.length)];
              const tx = src.x + dir[0];
              const ty = src.y + dir[1];
              if (tx >= 0 && tx < GRID_SIZE && ty >= 0 && ty < GRID_SIZE) {
                const targetCell = nextGrid[ty][tx];
                if (!targetCell.isFire && targetCell.type !== 'water') {
                  targetCell.isFire = true;
                  targetCell.fireTicks = 6;
                }
              }
            }
          }
          return nextGrid;
        });

        // 2. Resolve Agents
        setAgents(prevAgents => {
          // Keep a temporary deep copy of current agents for state checks
          const currentAgentsCopy = prevAgents.map(a => ({ ...a }));
          
          return prevAgents.map(agent => {
            const nextAgent = { ...agent };

            // Handle Speech Bubble decay
            if (nextAgent.speechBubble) {
              nextAgent.bubbleTimer -= 1;
              if (nextAgent.bubbleTimer <= 0) {
                nextAgent.speechBubble = null;
              }
            }

            // Decrement talk cooldowns
            if (nextAgent.talkCooldown > 0) {
              nextAgent.talkCooldown -= 1;
            }

            // A. If already talking, handle conversational ticks
            if (nextAgent.currentPartnerId) {
              nextAgent.talkTicks -= 1;
              nextAgent.status = 'Socializing';
              
              if (nextAgent.talkTicks <= 0) {
                // Done talking
                nextAgent.currentPartnerId = null;
                nextAgent.talkCooldown = 15; // cooldown before talking again
                nextAgent.status = 'Exploring';
              }
              return nextAgent;
            }

            // B. Check for fire hazard on agent's current cell
            const currentCell = grid[nextAgent.y][nextAgent.x];
            if (currentCell.isFire) {
              nextAgent.energy = Math.max(0, nextAgent.energy - 12);
              nextAgent.hydration = Math.max(0, nextAgent.hydration - 12);
              nextAgent.status = '🔥 FLEEING FIRE! 🔥';
              nextAgent.goal = 'rest'; // Head to house safety
              nextAgent.speechBubble = '🔥 OH NO! FIRE! 🔥';
              nextAgent.bubbleTimer = 2;
              triggerSound('alert');
              
              const closestHouse = findClosestTile(nextAgent.x, nextAgent.y, 'house', grid);
              if (closestHouse) {
                nextAgent.targetX = closestHouse.x;
                nextAgent.targetY = closestHouse.y;
              }
            } else {
              // Standard decay
              nextAgent.energy = Math.max(0, nextAgent.energy - 1);
              nextAgent.hydration = Math.max(0, nextAgent.hydration - 1.5);
              nextAgent.social = Math.max(0, nextAgent.social - 0.8);
            }

            // C. Social Check - Is another agent on an adjacent/same tile?
            let partnerFound = null;
            for (const partner of currentAgentsCopy) {
              if (partner.id !== nextAgent.id && !partner.currentPartnerId && partner.talkCooldown === 0) {
                const dist = Math.abs(nextAgent.x - partner.x) + Math.abs(nextAgent.y - partner.y);
                if (dist <= 1) {
                  partnerFound = partner;
                  break;
                }
              }
            }

            if (partnerFound && nextAgent.talkCooldown === 0) {
              // Initiate conversation!
              nextAgent.currentPartnerId = partnerFound.id;
              nextAgent.talkTicks = 3; // converse for 3 ticks
              nextAgent.social = Math.min(100, nextAgent.social + 35);
              
              // Generate the conversation logs (only write once per pair meeting)
              if (nextAgent.id < partnerFound.id) {
                triggerSound('social');
                const outcome = generateDialogue(nextAgent, partnerFound);
                
                // Add conversations to logs
                setLogs(prev => [
                  {
                    id: Date.now(),
                    time: timeStr,
                    type: 'social',
                    text: `${nextAgent.name} & ${partnerFound.name} crossed paths.`,
                    details: outcome.dialogue
                  },
                  ...prev
                ]);

                // Share rumors/memories
                const updateMemories = (a, rumor) => {
                  const m = [...a.memories];
                  if (!m.includes(rumor)) {
                    m.unshift(rumor);
                  }
                  return m.slice(0, 10);
                };

                // Propagate items to state (will trigger on next render for both agents)
                setTimeout(() => {
                  setAgents(agentsList => agentsList.map(a => {
                    if (a.id === nextAgent.id) {
                      const updatedMem = updateMemories(a, `Rumor from ${partnerFound.name}: "${outcome.sharedRumorFrom2}"`);
                      let currentGold = a.gold;
                      let currentWood = a.wood;
                      if (outcome.tradeExecuted) {
                        triggerSound('trade');
                        if (a.id === 'aqua') { currentGold += 1; currentWood -= 2; }
                        if (a.id === 'terra') { currentGold -= 1; currentWood += 2; }
                      }
                      return {
                        ...a,
                        memories: updatedMem,
                        gold: currentGold,
                        wood: currentWood,
                        speechBubble: outcome.tradeExecuted ? '💰 Let\'s trade! 💰' : '💬 Blah blah... 💬',
                        bubbleTimer: 2
                      };
                    }
                    if (a.id === partnerFound.id) {
                      const updatedMem = updateMemories(a, `Rumor from ${nextAgent.name}: "${outcome.sharedRumorFrom1}"`);
                      let currentGold = a.gold;
                      let currentWood = a.wood;
                      if (outcome.tradeExecuted) {
                        if (a.id === 'aqua') { currentGold += 1; currentWood -= 2; }
                        if (a.id === 'terra') { currentGold -= 1; currentWood += 2; }
                      }
                      return {
                        ...a,
                        memories: updatedMem,
                        gold: currentGold,
                        wood: currentWood,
                        speechBubble: outcome.tradeExecuted ? '💰 Deal! 💰' : '💬 Oh, really? 💬',
                        bubbleTimer: 2
                      };
                    }
                    return a;
                  }));
                  
                  if (outcome.tradeExecuted) {
                    setLogs(prev => [
                      { id: Date.now() + 1, time: timeStr, type: 'activity', text: `Trade executed: ${outcome.tradeDetails}`, details: 'Resource items updated in inventories.' },
                      ...prev
                    ]);
                  }
                }, 0);
              }

              nextAgent.status = 'Socializing';
              return nextAgent;
            }

            // D. Goal State Machine (if not conversing)
            // Need water?
            if (nextAgent.hydration < 25 && nextAgent.goal !== 'hydrate') {
              nextAgent.goal = 'hydrate';
              nextAgent.status = 'Seeking Water (Thirsty)';
              const waterTile = findClosestTile(nextAgent.x, nextAgent.y, 'water', grid);
              if (waterTile) {
                nextAgent.targetX = waterTile.x;
                nextAgent.targetY = waterTile.y;
              }
            }
            // Need rest?
            else if (nextAgent.energy < 25 && nextAgent.goal !== 'rest') {
              nextAgent.goal = 'rest';
              nextAgent.status = 'Heading Home (Exhausted)';
              const houseTile = findClosestTile(nextAgent.x, nextAgent.y, 'house', grid);
              if (houseTile) {
                nextAgent.targetX = houseTile.x;
                nextAgent.targetY = houseTile.y;
              }
            }
            // Idle or trait goal fulfilled? Pick a new one
            else if (nextAgent.goal === 'idle' || !nextAgent.goal) {
              const dice = Math.random();
              
              if (nextAgent.id === 'aero') {
                // Aero is social - target another agent to walk to them
                const others = currentAgentsCopy.filter(o => o.id !== nextAgent.id);
                const randomOther = others[Math.floor(Math.random() * others.length)];
                nextAgent.goal = 'socialize';
                nextAgent.status = `Looking for ${randomOther.name}`;
                nextAgent.targetX = randomOther.x;
                nextAgent.targetY = randomOther.y;
              }
              else if (nextAgent.id === 'terra' || (nextAgent.id === 'ignis' && dice < 0.6)) {
                // Mine gold
                nextAgent.goal = 'mine_gold';
                nextAgent.status = 'Searching for Gold';
                const mine = findClosestTile(nextAgent.x, nextAgent.y, 'goldmine', grid);
                if (mine) {
                  nextAgent.targetX = mine.x;
                  nextAgent.targetY = mine.y;
                }
              }
              else {
                // Gather wood
                nextAgent.goal = 'gather_wood';
                nextAgent.status = 'Searching for Wood';
                const forest = findClosestTile(nextAgent.x, nextAgent.y, 'forest', grid);
                if (forest) {
                  nextAgent.targetX = forest.x;
                  nextAgent.targetY = forest.y;
                }
              }
            }

            // E. Perform action if reached destination
            const distToTarget = Math.abs(nextAgent.x - nextAgent.targetX) + Math.abs(nextAgent.y - nextAgent.targetY);
            if (distToTarget === 0) {
              if (nextAgent.goal === 'hydrate') {
                nextAgent.hydration = Math.min(100, nextAgent.hydration + 35);
                nextAgent.status = 'Drinking Water 💧';
                if (nextAgent.hydration >= 100) nextAgent.goal = 'idle';
              }
              else if (nextAgent.goal === 'rest') {
                nextAgent.energy = Math.min(100, nextAgent.energy + 25);
                nextAgent.status = 'Resting at home 😴';
                if (nextAgent.energy >= 95) nextAgent.goal = 'idle';
              }
              else if (nextAgent.goal === 'mine_gold') {
                nextAgent.gold += 1;
                nextAgent.energy = Math.max(10, nextAgent.energy - 4);
                nextAgent.status = 'Mining Gold ⛏️';
                nextAgent.goal = 'idle';
                
                // Add activity log
                setLogs(prev => [
                  { id: Date.now() + 2, time: timeStr, type: 'activity', text: `${nextAgent.name} mined 1 Gold.`, details: `Total wealth: ${nextAgent.gold} Gold. Energy decreased.` },
                  ...prev
                ]);
              }
              else if (nextAgent.goal === 'gather_wood') {
                nextAgent.wood += 1;
                nextAgent.energy = Math.max(10, nextAgent.energy - 3);
                nextAgent.status = 'Gathering Wood 🪓';
                nextAgent.goal = 'idle';

                // Add activity log
                setLogs(prev => [
                  { id: Date.now() + 3, time: timeStr, type: 'activity', text: `${nextAgent.name} gathered 1 Wood.`, details: `Total stock: ${nextAgent.wood} Wood. Energy decreased.` },
                  ...prev
                ]);
              }
              else if (nextAgent.goal === 'socialize') {
                nextAgent.goal = 'idle';
              }
            } 
            // F. Otherwise, pathfind and step
            else {
              // Periodically re-target other agent's position if socializing, since they move
              if (nextAgent.goal === 'socialize' && Math.random() < 0.3) {
                const partner = currentAgentsCopy.find(o => o.name === nextAgent.status.replace('Looking for ', ''));
                if (partner) {
                  nextAgent.targetX = partner.x;
                  nextAgent.targetY = partner.y;
                }
              }

              const path = findPath(nextAgent.x, nextAgent.y, nextAgent.targetX, nextAgent.targetY, grid);
              if (path && path.length > 0) {
                const [nextX, nextY] = path[0];
                nextAgent.x = nextX;
                nextAgent.y = nextY;
                
                // Set orientation/status
                if (nextAgent.goal === 'mine_gold') nextAgent.status = 'Walking to Mines';
                else if (nextAgent.goal === 'gather_wood') nextAgent.status = 'Walking to Forests';
                else if (nextAgent.goal === 'rest') nextAgent.status = 'Heading Home';
                else if (nextAgent.goal === 'hydrate') nextAgent.status = 'Heading to Water';
                else nextAgent.status = 'Exploring';
              } else {
                // Path blocked - pick random tile and try to wander
                nextAgent.goal = 'idle';
                const wanderDirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
                const randDir = wanderDirs[Math.floor(Math.random() * wanderDirs.length)];
                const wx = Math.max(0, Math.min(GRID_SIZE - 1, nextAgent.x + randDir[0]));
                const wy = Math.max(0, Math.min(GRID_SIZE - 1, nextAgent.y + randDir[1]));
                if (!grid[wy][wx].isFire) {
                  nextAgent.x = wx;
                  nextAgent.y = wy;
                }
              }
            }

            return nextAgent;
          });
        });
      }, tickSpeed);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, tickSpeed, grid, getFormattedTime, triggerSound]);

  // Clean up lightning strikes after animation finishes
  useEffect(() => {
    if (lightningStrikes.length > 0) {
      const timer = setTimeout(() => {
        setLightningStrikes(prev => prev.slice(1));
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [lightningStrikes]);

  return {
    grid,
    agents,
    logs,
    activeTool,
    setActiveTool,
    tickSpeed,
    setTickSpeed,
    isPlaying,
    setIsPlaying,
    lightningStrikes,
    selectedAgentId,
    setSelectedAgentId,
    handleCellClick,
    whisperRumorToAgent,
    resetSimulation,
    triggerSound
  };
}
