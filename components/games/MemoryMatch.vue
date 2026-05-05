<template>
  <div class="h-full w-full flex flex-col bg-[#0b1326] p-4 text-[#dae2fd]">

    <!-- Game HUD -->
    <div class="flex justify-between items-center mb-6 bg-[#171f33] p-4 rounded-lg border border-[#3c494c] shadow-[0_0_15px_rgba(34,211,238,0.1)]">
        <div>
           <span class="text-xs text-[#859397] font-bold uppercase tracking-wider block" style="font-family: 'Space Grotesk', sans-serif;">MOVES</span>
           <span class="text-2xl font-bold text-[#8aebff]" style="font-family: 'Space Grotesk', sans-serif;">{{ moves }}</span>
        </div>
        <div class="text-center">
            <span class="text-xs text-[#859397] font-bold uppercase tracking-wider block" style="font-family: 'Space Grotesk', sans-serif;">MATCHES</span>
            <span class="text-2xl font-bold text-[#c4abff]" style="font-family: 'Space Grotesk', sans-serif;">{{ matches }} / {{ totalPairs }}</span>
        </div>
    </div>

    <!-- 4x4 Grid Area -->
    <div class="flex-1 flex items-center justify-center">
      <div v-if="!hasWon && !isGameOver" class="grid grid-cols-4 gap-3 md:gap-4 w-full max-w-sm mx-auto">
        <div
          v-for="card in cards"
          :key="card.id"
          class="aspect-square relative cursor-pointer [perspective:1000px]"
          @click="flipCard(card)"
        >
          <div class="w-full h-full transition-transform duration-500 [transform-style:preserve-3d]" :class="{ '[transform:rotateY(180deg)]': card.isFlipped || card.isMatched }">

            <!-- Card Back (Hidden) -->
            <div class="absolute w-full h-full bg-[#171f33] border-2 border-[#22d3ee] rounded-lg [backface-visibility:hidden] flex items-center justify-center overflow-hidden shadow-[0_0_10px_rgba(34,211,238,0.3)] hover:shadow-[0_0_15px_rgba(34,211,238,0.6)] hover:border-[#8aebff] transition-all">
                <div class="w-8 h-8 border-2 border-[#005763] rotate-45"></div>
            </div>

            <!-- Card Front (Revealed) -->
            <div class="absolute w-full h-full bg-[#2d3449] border-2 border-[#8b5cf6] rounded-lg [backface-visibility:hidden] [transform:rotateY(180deg)] flex items-center justify-center text-4xl shadow-[0_0_10px_rgba(139,92,246,0.5)]">
               {{ card.icon }}
            </div>

          </div>
        </div>
      </div>

      <!-- End State -->
      <div v-else class="text-center bg-[#171f33] p-8 rounded-lg border border-[#8b5cf6] shadow-[0_0_20px_rgba(139,92,246,0.3)]">
         <h2 class="text-3xl font-bold text-[#c4abff] mb-4" style="font-family: 'Space Grotesk', sans-serif;">
            {{ hasWon ? 'MEMORY SEQUENCE RESTORED' : 'SEQUENCE FAILED' }}
         </h2>
         <p class="text-xl text-[#dae2fd] mb-6">Total Moves: {{ moves }}</p>
         <button @click="initGame" class="bg-[#8b5cf6] text-white px-8 py-3 rounded font-bold hover:bg-[#c4abff] hover:text-[#3c0091] transition-all shadow-[0_0_10px_rgba(139,92,246,0.5)]" style="font-family: 'Space Grotesk', sans-serif;">
            REBOOT SYSTEM
         </button>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const props = defineProps({
  isPaused: Boolean
});
const emit = defineEmits(['start', 'end', 'score']);

// ICONS: Hacker skull, rocket, cat, alien, ghost, robot, code, chip
const ICONS = ['☠️', '🚀', '😺', '👾', '👻', '🤖', '💻', '🔋'];

const cards = ref([]);
const moves = ref(0);
const matches = ref(0);
const flippedCards = ref([]);
const totalPairs = ref(8);
const hasWon = ref(false);
const isGameOver = ref(false);
const isLocked = ref(false);
const gameStarted = ref(false);

const initGame = () => {
    moves.value = 0;
    matches.value = 0;
    flippedCards.value = [];
    hasWon.value = false;
    isGameOver.value = false;
    isLocked.value = false;
    gameStarted.value = false;

    // Create 8 pairs
    let deck = [...ICONS, ...ICONS];

    // Shuffle (Fisher-Yates)
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }

    cards.value = deck.map((icon, index) => ({
        id: index,
        icon: icon,
        isFlipped: false,
        isMatched: false
    }));
};

const flipCard = (card) => {
    if (isLocked.value || card.isFlipped || card.isMatched || props.isPaused) return;

    if (!gameStarted.value) {
        gameStarted.value = true;
        emit('start');
    }

    card.isFlipped = true;
    flippedCards.value.push(card);

    if (flippedCards.value.length === 2) {
        moves.value++;
        checkForMatch();
    }
};

const checkForMatch = () => {
    const [card1, card2] = flippedCards.value;
    isLocked.value = true;

    if (card1.icon === card2.icon) {
        // Match found
        card1.isMatched = true;
        card2.isMatched = true;
        matches.value++;
        flippedCards.value = [];
        isLocked.value = false;

        // Base score addition for a match
        emit('score', 20);

        if (matches.value === totalPairs.value) {
            handleWin();
        }
    } else {
        // Not a match, flip back after delay
        setTimeout(() => {
            card1.isFlipped = false;
            card2.isFlipped = false;
            flippedCards.value = [];
            isLocked.value = false;
        }, 800);
    }
};

const handleWin = () => {
    hasWon.value = true;

    // Calculate final bonus. Fewer moves = higher bonus.
    // Perfect game is 8 moves.
    const extraMoves = moves.value - totalPairs.value;
    let bonus = 0;
    if (extraMoves <= 2) bonus = 100;
    else if (extraMoves <= 5) bonus = 50;
    else if (extraMoves <= 10) bonus = 20;

    emit('score', bonus);
    emit('end');
};

const forceEnd = () => {
    isGameOver.value = true;
    emit('end');
};

onMounted(() => {
    initGame();
});

defineExpose({
    initGame,
    flipCard,
    cards,
    moves,
    hasWon,
    forceEnd
});
</script>
