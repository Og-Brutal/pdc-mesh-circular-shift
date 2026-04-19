/**
 * shiftLogic.js — Pure shift algorithm functions for mesh circular shift
 * 
 * In a circular q-shift on p nodes: node i sends data to node (i + q) mod p
 * On a 2D mesh (√p × √p), this is decomposed into:
 *   Stage 1 — Row shift: each node shifts within its row by (q mod √p) positions
 *   Stage 2 — Column shift: each node shifts within its column by ⌊q/√p⌋ positions
 *   (with carry adjustment for wraparound)
 */

/**
 * Validate that p is a perfect square between 4 and 64
 */
export function validateP(p) {
  const sqrt = Math.sqrt(p);
  return p >= 4 && p <= 64 && Number.isInteger(sqrt);
}

/**
 * Validate that q is between 1 and p-1
 */
export function validateQ(q, p) {
  return q >= 1 && q <= p - 1 && Number.isInteger(q);
}

/**
 * Get the row and column shift amounts
 */
export function getShiftAmounts(p, q) {
  const sqrtP = Math.sqrt(p);
  const rowShift = q % sqrtP;
  const colShift = Math.floor(q / sqrtP);
  return { rowShift, colShift, sqrtP };
}

/**
 * Create the initial grid state
 * Returns a 2D array [row][col] where each cell contains its node index as data
 */
export function createInitialGrid(p) {
  const sqrtP = Math.sqrt(p);
  const grid = [];
  for (let r = 0; r < sqrtP; r++) {
    const row = [];
    for (let c = 0; c < sqrtP; c++) {
      const nodeIndex = r * sqrtP + c;
      row.push({ nodeIndex, data: nodeIndex });
    }
    grid.push(row);
  }
  return grid;
}

/**
 * Perform Stage 1: Row Shift
 * Each row performs a circular right shift by (q mod √p) positions
 * Returns the new grid state and arrow data for animation
 */
export function performRowShift(grid, p, q) {
  const { rowShift, sqrtP } = getShiftAmounts(p, q);
  const newGrid = grid.map(row => row.map(cell => ({ ...cell })));
  const arrows = [];

  for (let r = 0; r < sqrtP; r++) {
    for (let c = 0; c < sqrtP; c++) {
      // Data from column (c - rowShift + sqrtP) % sqrtP goes to column c
      const srcCol = ((c - rowShift) % sqrtP + sqrtP) % sqrtP;
      newGrid[r][c] = {
        nodeIndex: r * sqrtP + c,
        data: grid[r][srcCol].data,
      };
      if (rowShift > 0) {
        arrows.push({
          fromRow: r,
          fromCol: srcCol,
          toRow: r,
          toCol: c,
          data: grid[r][srcCol].data,
        });
      }
    }
  }

  return { grid: newGrid, arrows };
}

/**
 * Perform Stage 2: Column Shift
 * Columns shift by ⌊q/√p⌋, with an additional +1 for nodes that had a carry
 * Carry occurs when (original_col + rowShift) >= √p
 * After row shift, nodes in columns 0..rowShift-1 came from cols (√p-rowShift)..√p-1 → carry
 * Nodes in columns rowShift..√p-1 came from cols 0..√p-rowShift-1 → no carry
 */
export function performColumnShift(grid, p, q) {
  const { rowShift, colShift, sqrtP } = getShiftAmounts(p, q);
  const newGrid = grid.map(row => row.map(cell => ({ ...cell })));
  const arrows = [];

  for (let c = 0; c < sqrtP; c++) {
    // Determine if this column had carry in the row shift
    const hasCarry = c < rowShift;
    const totalColShift = colShift + (hasCarry ? 1 : 0);

    for (let r = 0; r < sqrtP; r++) {
      const srcRow = ((r - totalColShift) % sqrtP + sqrtP) % sqrtP;
      newGrid[r][c] = {
        nodeIndex: r * sqrtP + c,
        data: grid[srcRow][c].data,
      };
      if (totalColShift > 0) {
        arrows.push({
          fromRow: srcRow,
          fromCol: c,
          toRow: r,
          toCol: c,
          data: grid[srcRow][c].data,
        });
      }
    }
  }

  return { grid: newGrid, arrows };
}

/**
 * Perform the complete circular q-shift and return all stages
 */
export function performFullShift(p, q) {
  const initial = createInitialGrid(p);
  const stage1 = performRowShift(initial, p, q);
  const stage2 = performColumnShift(stage1.grid, p, q);

  return {
    initial,
    afterRowShift: stage1.grid,
    rowShiftArrows: stage1.arrows,
    afterColumnShift: stage2.grid,
    columnShiftArrows: stage2.arrows,
  };
}

/**
 * Verify the shift is correct: node i should contain data from node (i - q + p) mod p
 */
export function verifyShift(finalGrid, p, q) {
  const sqrtP = Math.sqrt(p);
  for (let r = 0; r < sqrtP; r++) {
    for (let c = 0; c < sqrtP; c++) {
      const nodeIndex = r * sqrtP + c;
      const expectedData = ((nodeIndex - q) % p + p) % p;
      if (finalGrid[r][c].data !== expectedData) {
        return false;
      }
    }
  }
  return true;
}

/**
 * Calculate complexity metrics
 */
export function calculateComplexity(p, q) {
  const sqrtP = Math.sqrt(p);
  const rowShift = q % sqrtP;
  const colShift = Math.floor(q / sqrtP);
  
  // Mesh steps: row shift + column shift
  const meshSteps = rowShift + colShift;
  
  // Ring steps: min(q, p - q)
  const ringSteps = Math.min(q, p - q);
  
  // Total communication steps for mesh (accounting for carry)
  const meshTotalSteps = rowShift + colShift + (rowShift > 0 ? 1 : 0);
  
  return {
    rowShiftAmount: rowShift,
    colShiftAmount: colShift,
    meshSteps,
    ringSteps,
    meshTotalSteps,
    meshFormula: `(${q} mod ${sqrtP}) + ⌊${q}/${sqrtP}⌋ = ${rowShift} + ${colShift} = ${meshSteps}`,
    ringFormula: `min(${q}, ${p}-${q}) = min(${q}, ${p - q}) = ${ringSteps}`,
    efficiency: ringSteps > 0 ? ((ringSteps - meshSteps) / ringSteps * 100).toFixed(1) : '0',
  };
}
