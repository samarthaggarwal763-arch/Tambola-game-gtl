import { CellData, TicketData, TicketColor } from '../types';

const TICKET_COLORS: TicketColor[] = ['orange', 'blue', 'green', 'purple', 'pink'];

// Helper to get random integer between min and max (inclusive)
const getRandomInt = (min: number, max: number) => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

// Helper to get N unique random numbers from a range
const getUniqueRandomNumbers = (count: number, min: number, max: number): number[] => {
  const nums = new Set<number>();
  while (nums.size < count) {
    nums.add(getRandomInt(min, max));
  }
  return Array.from(nums).sort((a, b) => a - b);
};

// Column ranges for Tambola
// Col 0: 1-9, Col 1: 10-19 ... Col 8: 80-90
const getColumnRange = (colIndex: number): { min: number, max: number } => {
  if (colIndex === 0) return { min: 1, max: 9 };
  if (colIndex === 8) return { min: 80, max: 90 };
  return { min: colIndex * 10, max: colIndex * 10 + 9 };
};

const generateTicketGrid = (): CellData[][] => {
  // 1. Initialize empty grid 3x9
  // We use a temporary structure to hold numbers before mapping to CellData
  const gridNumbers: (number | null)[][] = Array(3).fill(null).map(() => Array(9).fill(null));

  // 2. Determine structure: 5 numbers per row, total 15 numbers.
  // We need to ensure we don't have empty columns if possible, but standard logic 
  // prioritizes the row constraint (5 per row). 
  // To ensure a good distribution, we use rejection sampling to avoid empty columns if possible,
  // or just random distribution respecting the rule.
  
  let isValidStructure = false;
  let rowIndices: number[][] = [];

  // Attempt to generate a valid structure where every column has at least one number
  // Max attempts to prevent infinite loops (though probability of failure is low)
  let attempts = 0;
  while (!isValidStructure && attempts < 100) {
    attempts++;
    rowIndices = [];
    
    // Generate indices for 3 rows
    for (let r = 0; r < 3; r++) {
      const rowSet = new Set<number>();
      while (rowSet.size < 5) {
        rowSet.add(getRandomInt(0, 8));
      }
      rowIndices.push(Array.from(rowSet));
    }

    // Check column counts
    const colCounts = Array(9).fill(0);
    rowIndices.forEach(row => {
      row.forEach(colIdx => {
        colCounts[colIdx]++;
      });
    });

    // Valid if no column is empty (standard preference) AND no column has > 3 (physically impossible with 3 rows anyway)
    // Some strict generators allow empty columns, but it's better UX to have coverage.
    // We will accept it if no column is empty.
    const hasEmptyColumn = colCounts.some(c => c === 0);
    if (!hasEmptyColumn) {
      isValidStructure = true;
    }
  }

  // Fallback: If we couldn't find a perfect non-empty-column structure quickly, use the last generated one.
  // (It is extremely likely to find one within 100 tries).

  // 3. Fill the numbers based on structure
  // We need to know how many numbers are in each column to generate them sorted vertically
  const colOccupancy: { [key: number]: number } = {}; // colIndex -> count
  rowIndices.forEach(row => {
    row.forEach(colIdx => {
      colOccupancy[colIdx] = (colOccupancy[colIdx] || 0) + 1;
    });
  });

  // Generate numbers for each column
  const colNumbers: { [key: number]: number[] } = {};
  for (let c = 0; c < 9; c++) {
    const count = colOccupancy[c] || 0;
    if (count > 0) {
      const range = getColumnRange(c);
      colNumbers[c] = getUniqueRandomNumbers(count, range.min, range.max);
    } else {
      colNumbers[c] = [];
    }
  }

  // Place numbers into the grid
  // We iterate columns, populate the rows that have a placeholder for this column
  for (let c = 0; c < 9; c++) {
    const nums = colNumbers[c]; // Already sorted
    let numIndex = 0;
    for (let r = 0; r < 3; r++) {
      // Check if this row (r) has a mark at column (c)
      if (rowIndices[r].includes(c)) {
        gridNumbers[r][c] = nums[numIndex];
        numIndex++;
      }
    }
  }

  // 4. Convert to CellData
  return gridNumbers.map((row, rIdx) => 
    row.map((val, cIdx) => ({
      id: `cell-${rIdx}-${cIdx}-${Date.now()}-${Math.random()}`,
      value: val,
      marked: false
    }))
  );
};

export const generateTickets = (count: number): TicketData[] => {
  const tickets: TicketData[] = [];
  for (let i = 0; i < count; i++) {
    tickets.push({
      id: `ticket-${Date.now()}-${i}`,
      grid: generateTicketGrid(),
      color: TICKET_COLORS[i % TICKET_COLORS.length]
    });
  }
  return tickets;
};