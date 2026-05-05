<template>
  <div class="h-full w-full flex flex-col bg-[#0b1326] p-4 text-[#dae2fd] font-mono">

    <!-- Game Controls / IDE Header -->
    <div class="flex justify-between items-center bg-[#171f33] p-3 border-b border-[#3c494c] rounded-t-md">
      <div class="flex items-center space-x-4">
        <div class="text-xs">
          <span class="text-[#859397]">BUGS_LEFT: </span>
          <span class="text-[#ffb4ab] font-bold">{{ flagsLeft }}</span>
        </div>
      </div>
      <div class="flex space-x-2">
        <button @click="initGame(9, 9, 10)" class="px-2 py-1 text-xs border border-[#3c494c] rounded hover:border-[#22d3ee] hover:text-[#22d3ee]">EASY</button>
        <button @click="initGame(16, 16, 40)" class="px-2 py-1 text-xs border border-[#3c494c] rounded hover:border-[#8b5cf6] hover:text-[#8b5cf6]">MED</button>
      </div>
    </div>

    <!-- Game Grid -->
    <div class="flex-1 flex items-center justify-center bg-[#060e20] p-4 overflow-auto rounded-b-md border border-t-0 border-[#3c494c]">
      <div v-if="!isGameOver && !hasWon" class="inline-grid gap-1" :style="{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }">
        <template v-for="(row, r) in grid" :key="'r'+r">
          <div
            v-for="(cell, c) in row" :key="'c'+c"
            @click="revealCell(r, c)"
            @contextmenu.prevent="toggleFlag(r, c)"
            class="w-8 h-8 flex items-center justify-center text-sm font-bold cursor-pointer transition-colors border"
            :class="[
              cell.isRevealed
                ? 'bg-[#171f33] border-[#283044]'
                : 'bg-[#2d3449] border-[#3c494c] hover:bg-[#31394d]',
              cell.isRevealed && cell.isMine ? 'bg-[#93000a] border-[#ffb4ab]' : ''
            ]"
          >
            <!-- Content -->
            <span v-if="cell.isFlagged" class="text-[#ffb4ab]">🔴</span>
            <span v-else-if="cell.isRevealed && cell.isMine" class="text-[#ffb4ab]">🐛</span>
            <span v-else-if="cell.isRevealed && cell.neighborMines > 0" :style="{ color: getNumberColor(cell.neighborMines) }">
              {{ cell.neighborMines }}
            </span>
          </div>
        </template>
      </div>
      <div v-else class="text-center">
         <h2 class="text-2xl font-bold mb-4" :class="hasWon ? 'text-[#22d3ee]' : 'text-[#ffb4ab]'" style="font-family: 'Space Grotesk', sans-serif;">
            {{ hasWon ? 'SYSTEM COMPILED SUCCESSFULLY' : 'FATAL EXCEPTION: BUG ENCOUNTERED' }}
         </h2>
         <button @click="initGame(rows, cols, totalMines)" class="px-4 py-2 border border-[#859397] rounded hover:border-[#dae2fd]">RESTART MODULE</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';

const props = defineProps({
  isPaused: Boolean
});

const emit = defineEmits(['start', 'end', 'score']);

const rows = ref(9);
const cols = ref(9);
const totalMines = ref(10);

const grid = ref([]);
const isGameOver = ref(false);
const hasWon = ref(false);
const flagsPlaced = ref(0);
const cellsRevealed = ref(0);
const firstClick = ref(true);

const flagsLeft = computed(() => totalMines.value - flagsPlaced.value);

const initGame = (r, c, m) => {
  rows.value = r;
  cols.value = c;
  totalMines.value = m;
  isGameOver.value = false;
  hasWon.value = false;
  flagsPlaced.value = 0;
  cellsRevealed.value = 0;
  firstClick.value = true;

  grid.value = Array.from({ length: r }, () =>
    Array.from({ length: c }, () => ({
      isMine: false,
      isRevealed: false,
      isFlagged: false,
      neighborMines: 0
    }))
  );
};

const placeMines = (excludeR, excludeC) => {
  let minesPlaced = 0;
  while (minesPlaced < totalMines.value) {
    const r = Math.floor(Math.random() * rows.value);
    const c = Math.floor(Math.random() * cols.value);

    // Don't place on first click or if already a mine
    if (!grid.value[r][c].isMine && (Math.abs(r - excludeR) > 1 || Math.abs(c - excludeC) > 1)) {
      grid.value[r][c].isMine = true;
      minesPlaced++;
    }
  }
  calculateNeighbors();
};

const calculateNeighbors = () => {
  for (let r = 0; r < rows.value; r++) {
    for (let c = 0; c < cols.value; c++) {
      if (!grid.value[r][c].isMine) {
        let count = 0;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < rows.value && nc >= 0 && nc < cols.value && grid.value[nr][nc].isMine) {
              count++;
            }
          }
        }
        grid.value[r][c].neighborMines = count;
      }
    }
  }
};

const revealCell = (r, c) => {
  if (isGameOver.value || hasWon.value || props.isPaused) return;
  const cell = grid.value[r][c];
  if (cell.isRevealed || cell.isFlagged) return;

  if (firstClick.value) {
    firstClick.value = false;
    placeMines(r, c);
    emit('start'); // Notify BaseGameComponent to start timer
  }

  cell.isRevealed = true;
  cellsRevealed.value++;

  if (cell.isMine) {
    handleLoss();
    return;
  }

  if (cell.neighborMines === 0) {
    // Reveal neighbors
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < rows.value && nc >= 0 && nc < cols.value) {
          revealCell(nr, nc);
        }
      }
    }
  }

  checkWin();
};

const toggleFlag = (r, c) => {
  if (isGameOver.value || hasWon.value || props.isPaused || firstClick.value) return;
  const cell = grid.value[r][c];
  if (cell.isRevealed) return;

  if (!cell.isFlagged && flagsPlaced.value < totalMines.value) {
    cell.isFlagged = true;
    flagsPlaced.value++;
  } else if (cell.isFlagged) {
    cell.isFlagged = false;
    flagsPlaced.value--;
  }
};

const handleLoss = () => {
  isGameOver.value = true;
  // Reveal all mines
  for (let r = 0; r < rows.value; r++) {
    for (let c = 0; c < cols.value; c++) {
      if (grid.value[r][c].isMine) {
        grid.value[r][c].isRevealed = true;
      }
    }
  }

  // Calculate partial score based on revealed safe cells
  const safeCells = (rows.value * cols.value) - totalMines.value;
  const score = Math.floor((cellsRevealed.value / safeCells) * 100);
  emit('score', score);
  emit('end');
};

const checkWin = () => {
  const safeCells = (rows.value * cols.value) - totalMines.value;
  if (cellsRevealed.value === safeCells) {
    hasWon.value = true;
    // Base score + bonus for winning based on difficulty
    const bonus = totalMines.value * 10;
    emit('score', 100 + bonus);
    emit('end');
  }
};

const getNumberColor = (num) => {
  const colors = ['#22d3ee', '#8aebff', '#8b5cf6', '#c4abff', '#ffb4ab', '#ffdad6', '#dae2fd', '#859397'];
  return colors[(num - 1) % colors.length];
};

onMounted(() => {
  initGame(9, 9, 10);
});

// Expose methods for tests if needed
defineExpose({
    grid,
    initGame,
    revealCell,
    toggleFlag,
    isGameOver,
    hasWon
});
</script>
