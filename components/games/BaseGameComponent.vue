<template>
  <div class="w-full max-w-4xl mx-auto bg-[#171f33] border border-[#3c494c] rounded-lg overflow-hidden shadow-[0_0_20px_rgba(34,211,238,0.15)] flex flex-col h-[80vh]">

    <!-- Game Header -->
    <header class="bg-[#060e20] border-b border-[#3c494c] p-4 flex justify-between items-center z-10 relative">
      <div class="flex flex-col">
        <span class="text-xs font-bold text-[#859397] uppercase tracking-wider mb-1" style="font-family: 'Space Grotesk', sans-serif;">Current Score</span>
        <span class="text-2xl font-bold text-[#22d3ee] drop-shadow-[0_0_5px_rgba(34,211,238,0.5)]" style="font-family: 'Space Grotesk', sans-serif;">{{ score }}</span>
      </div>

      <div class="flex flex-col items-center">
         <span class="text-xs font-bold text-[#859397] uppercase tracking-wider mb-1" style="font-family: 'Space Grotesk', sans-serif;">Time Left</span>
         <span class="text-2xl font-bold text-[#ffb4ab]" style="font-family: 'Space Grotesk', sans-serif;">{{ formattedTime }}</span>
      </div>

      <button @click="togglePause" class="w-12 h-12 rounded border border-[#8b5cf6] flex items-center justify-center text-[#8b5cf6] hover:bg-[#8b5cf6] hover:text-white transition-all shadow-[0_0_10px_rgba(139,92,246,0.3)]">
        <span v-if="!isPaused" class="font-bold text-lg" style="font-family: 'Space Grotesk', sans-serif;">||</span>
        <span v-else class="font-bold text-lg" style="font-family: 'Space Grotesk', sans-serif;">►</span>
      </button>
    </header>

    <!-- Main Game Canvas Area -->
    <main class="flex-1 relative bg-[#0b1326] bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCI+CjxyZWN0IHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMWMyMzM0IiBzdHJva2Utd2lkdGg9IjEiLz4KPC9zdmc+')] p-4">

      <!-- Overlay for Pause/Game Over -->
      <div v-if="isPaused || isGameOver" class="absolute inset-0 bg-[#060e20] bg-opacity-80 backdrop-blur-sm z-20 flex flex-col items-center justify-center p-6">
        <h2 class="text-4xl font-bold mb-4 tracking-widest text-center" :class="isGameOver ? 'text-[#ffb4ab]' : 'text-[#c4abff]'" style="font-family: 'Space Grotesk', sans-serif;">
          {{ isGameOver ? 'GAME OVER' : 'SESSION PAUSED' }}
        </h2>
        <p v-if="isGameOver" class="text-xl text-[#dae2fd] mb-8 font-bold" style="font-family: 'Inter', sans-serif;">Final Score: {{ score }}</p>

        <button v-if="!isGameOver" @click="togglePause" class="bg-transparent border-2 border-[#8b5cf6] text-[#c4abff] font-bold py-3 px-8 rounded hover:bg-[#8b5cf6] hover:text-white transition-all shadow-[0_0_15px_rgba(139,92,246,0.5)]" style="font-family: 'Space Grotesk', sans-serif;">
          RESUME OPERATION
        </button>
        <button v-else @click="startGame" class="hidden bg-transparent border-2 border-[#22d3ee] text-[#22d3ee] font-bold py-3 px-8 rounded hover:bg-[#22d3ee] hover:text-[#00363e] transition-all shadow-[0_0_15px_rgba(34,211,238,0.5)]" style="font-family: 'Space Grotesk', sans-serif;">
          RESTART PROTOCOL
        </button>
      </div>

      <!-- Slot for specific game implementation -->
      <slot :isPaused="isPaused" :isGameOver="isGameOver"></slot>

    </main>

    <!-- Footer Actions -->
    <footer class="bg-[#060e20] border-t border-[#3c494c] p-4 z-10 relative">
       <button @click="submitScore" :disabled="!isGameOver" class="w-full bg-[#22d3ee] text-[#00363e] font-bold py-4 rounded text-lg tracking-widest transition-all disabled:opacity-50 disabled:bg-[#859397] hover:bg-[#8aebff] hover:shadow-[0_0_20px_rgba(34,211,238,0.8)]" style="font-family: 'Space Grotesk', sans-serif;">
         SUBMIT SCORE
       </button>
    </footer>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';

const props = defineProps({
  gameId: { type: String, required: true },
  initialTime: { type: Number, default: 60 }
});

const emit = defineEmits(['submit']);

const score = ref(0);
const timeLeft = ref(props.initialTime);
const isPaused = ref(false);
const isGameOver = ref(false);
let timer = null;

const formattedTime = computed(() => {
  const m = Math.floor(timeLeft.value / 60).toString().padStart(2, '0');
  const s = (timeLeft.value % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
});

const startGame = () => {
  score.value = 0;
  timeLeft.value = props.initialTime;
  isGameOver.value = false;
  isPaused.value = false;

  if (timer) clearInterval(timer);
  timer = setInterval(() => {
    if (!isPaused.value && !isGameOver.value) {
      if (timeLeft.value > 0) {
        timeLeft.value--;
      } else {
        endGame();
      }
    }
  }, 1000);
};

const togglePause = () => {
  if (!isGameOver.value) {
    isPaused.value = !isPaused.value;
  }
};

const endGame = () => {
  isGameOver.value = true;
  if (timer) clearInterval(timer);
};

const addScore = (points) => {
  if (!isPaused.value && !isGameOver.value) {
    score.value += points;
  }
};

const submitScore = () => {
  emit('submit', score.value);
};

// Expose methods to parent game components
defineExpose({
  startGame,
  togglePause,
  endGame,
  addScore,
  score,
  timeLeft
});
</script>
