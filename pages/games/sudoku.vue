<template>
  <div class="min-h-screen bg-[#0b1326] p-4 flex items-center justify-center">
    <BaseGameComponent
        ref="gameBase"
        gameId="sudoku"
        :initialTime="300"
        @submit="handleScoreSubmit"
    >
      <template #default="{ isPaused, isGameOver }">
          <div class="h-full w-full flex flex-col items-center justify-center border-2 border-dashed border-[#3c494c] p-8 text-center">
             <div class="text-[#22d3ee] mb-4">
                 <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="3" y1="9" x2="21" y2="9"></line><line x1="3" y1="15" x2="21" y2="15"></line><line x1="9" y1="3" x2="9" y2="21"></line><line x1="15" y1="3" x2="15" y2="21"></line></svg>
             </div>
             <h3 class="text-xl font-bold text-[#dae2fd] mb-2" style="font-family: 'Space Grotesk', sans-serif;">SUDOKU CORE</h3>
             <p class="text-[#bbc9cd] mb-6 font-mono text-sm max-w-xs">Initialize module to begin grid generation and pattern matching sequence.</p>

             <button v-if="!hasStarted && !isGameOver" @click="startMockGame" class="bg-[#8b5cf6] text-white px-6 py-2 rounded font-bold hover:bg-[#c4abff] hover:text-[#3c0091] transition-colors shadow-[0_0_10px_rgba(139,92,246,0.4)]" style="font-family: 'Space Grotesk', sans-serif;">
                INITIALIZE MODULE
             </button>

             <div v-if="hasStarted && !isGameOver && !isPaused" class="flex gap-4">
                 <button @click="$refs.gameBase.addScore(10)" class="border border-[#22d3ee] text-[#22d3ee] px-4 py-2 rounded hover:bg-[#22d3ee] hover:text-[#0b1326]">+10 PT</button>
                 <button @click="$refs.gameBase.endGame()" class="bg-[#ffb4ab] text-[#690005] px-4 py-2 rounded font-bold">FORCE FINISH</button>
             </div>
          </div>
      </template>
    </BaseGameComponent>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import BaseGameComponent from '../../components/games/BaseGameComponent.vue';

const gameBase = ref(null);
const hasStarted = ref(false);
const serverStartTime = ref(null);
const serverStartHash = ref(null);

// In a real app this comes from useUser()/pinia
const MOCK_USER_ID = 'user_123';
const SECRET_KEY_FRONTEND = 'default_dev_secret_key_123';

const startMockGame = async () => {
    hasStarted.value = true;
    try {
        const response = await $fetch('/api/start-game', {
            method: 'POST',
            body: { gameId: 'sudoku', userId: MOCK_USER_ID }
        });
        serverStartTime.value = response.startTime;
        serverStartHash.value = response.startHash;
        gameBase.value.startGame();
    } catch (e) {
        console.error("Failed to start game", e);
        alert("Server error initializing module.");
    }
};

const handleScoreSubmit = async (finalScore) => {
    if (!serverStartTime.value) return;

    // We must generate hash client-side: SHA-256(score + userId + gameId + timestamp + SECRET_KEY_FRONTEND)
    // For browser environment, we use Web Crypto API
    const timestamp = Date.now();
    const payload = `${finalScore}${MOCK_USER_ID}sudoku${timestamp}${SECRET_KEY_FRONTEND}`;

    try {
        const encoder = new TextEncoder();
        const data = encoder.encode(payload);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

        const response = await $fetch('/api/submit-score', {
            method: 'POST',
            body: {
                score: finalScore,
                gameId: 'sudoku',
                timestamp: timestamp,
                hash: hashHex,
                startTime: serverStartTime.value,
                startHash: serverStartHash.value,
                userId: MOCK_USER_ID
            }
        });
        alert(`Success: ${response.message}`);
    } catch (e) {
        console.error("Failed to submit score", e);
        alert(`Error: ${e.statusMessage || e.message}`);
    }
};
</script>
