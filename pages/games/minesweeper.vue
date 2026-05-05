<template>
  <div class="min-h-screen bg-[#0b1326] p-4 flex items-center justify-center">
    <BaseGameComponent
        ref="gameBase"
        gameId="minesweeper"
        :initialTime="600"
        @submit="handleScoreSubmit"
    >
      <template #default="{ isPaused, isGameOver }">
          <Minesweeper
            ref="minesweeperGame"
            :isPaused="isPaused"
            @start="customStartGame"
            @end="$refs.gameBase.endGame()"
            @score="(s) => $refs.gameBase.addScore(s)"
          />
      </template>
    </BaseGameComponent>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import BaseGameComponent from '../../components/games/BaseGameComponent.vue';
import Minesweeper from '../../components/games/Minesweeper.vue';

const gameBase = ref(null);
const minesweeperGame = ref(null);

const serverStartTime = ref(null);
const serverStartHash = ref(null);

const MOCK_USER_ID = 'user_123';
const SECRET_KEY_FRONTEND = 'default_dev_secret_key_123';

const customStartGame = async () => {
    try {
        const response = await $fetch('/api/start-game', {
            method: 'POST',
            body: { gameId: 'minesweeper', userId: MOCK_USER_ID }
        });
        serverStartTime.value = response.startTime;
        serverStartHash.value = response.startHash;
        gameBase.value.startGame();
    } catch (e) {
        console.error("Failed to start game", e);
        alert("Server error initializing module.");
    }
}

const handleScoreSubmit = async (finalScore) => {
    if (!serverStartTime.value || !serverStartHash.value) {
        alert('Cheat detected: Game start was not registered securely.');
        return;
    }

    const timestamp = Date.now();
    const payload = `${finalScore}${MOCK_USER_ID}minesweeper${timestamp}${SECRET_KEY_FRONTEND}`;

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
                gameId: 'minesweeper',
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
        alert(`Error: ${e.data?.statusMessage || e.message}`);
    }
};
</script>
