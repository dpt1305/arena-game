<template>
  <div class="min-h-screen bg-[#0b1326] text-[#dae2fd] p-6 font-sans">
    <header class="flex justify-between items-center mb-8 border-b border-[#3c494c] pb-4">
      <h1 class="text-2xl font-bold text-[#22d3ee] tracking-wider" style="font-family: 'Space Grotesk', sans-serif;">ITEM SHOP</h1>
      <div class="bg-[#171f33] px-4 py-2 rounded border border-[#22d3ee] shadow-[0_0_10px_rgba(34,211,238,0.2)]">
        <span class="text-xs uppercase text-[#859397] mr-2">Balance</span>
        <span class="font-bold text-[#a2eeff]">{{ userPoints }} PT</span>
      </div>
    </header>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div v-for="item in items" :key="item.id" class="bg-[#171f33] p-5 rounded-lg border border-[#3c494c] hover:border-[#8b5cf6] transition-colors group">
        <div class="flex justify-between items-start mb-4">
          <h2 class="text-xl font-bold text-[#c4abff] group-hover:text-[#e9ddff] transition-colors" style="font-family: 'Space Grotesk', sans-serif;">{{ item.name }}</h2>
          <span class="bg-[#060e20] px-2 py-1 rounded text-sm font-bold text-[#2fd9f4] border border-[#3c494c]">{{ item.price }} PT</span>
        </div>
        <p class="text-sm text-[#bbc9cd] mb-6 h-10">{{ item.description }}</p>

        <button v-if="!item.requiresTarget" @click="buyItem(item)" class="w-full bg-transparent border border-[#22d3ee] text-[#22d3ee] font-bold py-2 rounded hover:bg-[#22d3ee] hover:text-[#00363e] transition-all" style="font-family: 'Space Grotesk', sans-serif;">
          PURCHASE
        </button>
        <button v-else @click="selectSabotageTarget(item)" class="w-full bg-transparent border border-[#8b5cf6] text-[#8b5cf6] font-bold py-2 rounded hover:bg-[#8b5cf6] hover:text-[#ffffff] transition-all shadow-[0_0_10px_rgba(139,92,246,0.1)] hover:shadow-[0_0_15px_rgba(139,92,246,0.5)]" style="font-family: 'Space Grotesk', sans-serif;">
          SELECT TARGET
        </button>
      </div>
    </div>

    <!-- Targeting Modal -->
    <div v-if="showTargetModal" class="fixed inset-0 bg-[#060e20] bg-opacity-80 flex items-center justify-center p-4 backdrop-blur-sm z-50">
      <div class="bg-[#171f33] p-6 rounded-lg border border-[#8b5cf6] w-full max-w-md shadow-[0_0_30px_rgba(139,92,246,0.2)]">
        <h3 class="text-xl font-bold text-[#c4abff] mb-4 text-center" style="font-family: 'Space Grotesk', sans-serif;">ACTIVATE: {{ selectedItem?.name }}</h3>
        <p class="text-sm text-[#bbc9cd] mb-6 text-center">Select a rival guild to sabotage.</p>

        <div class="space-y-3 mb-6">
          <label v-for="guild in guilds" :key="guild.id" class="flex items-center p-3 border rounded cursor-pointer transition-colors" :class="selectedTarget === guild.id ? 'border-[#22d3ee] bg-[#060e20]' : 'border-[#3c494c] hover:border-[#859397]'">
            <input type="radio" :value="guild.id" v-model="selectedTarget" class="sr-only">
            <div class="w-4 h-4 rounded-full border border-[#22d3ee] mr-3 flex items-center justify-center">
              <div v-if="selectedTarget === guild.id" class="w-2 h-2 rounded-full bg-[#22d3ee]"></div>
            </div>
            <span class="font-bold text-[#dae2fd]">{{ guild.name }}</span>
            <span class="ml-auto text-xs text-[#859397]">Rank {{ guild.rank }}</span>
          </label>
        </div>

        <div class="flex space-x-4">
          <button @click="showTargetModal = false" class="flex-1 bg-transparent border border-[#859397] text-[#bbc9cd] font-bold py-2 rounded hover:text-[#dae2fd] transition-colors" style="font-family: 'Space Grotesk', sans-serif;">CANCEL</button>
          <button @click="confirmSabotage" :disabled="!selectedTarget" class="flex-1 bg-[#8b5cf6] text-[#ffffff] font-bold py-2 rounded hover:bg-[#c4abff] hover:text-[#3c0091] transition-all disabled:opacity-50 disabled:cursor-not-allowed" style="font-family: 'Space Grotesk', sans-serif;">CHIM LỢN</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const userPoints = ref(1500);
const showTargetModal = ref(false);
const selectedItem = ref(null);
const selectedTarget = ref(null);

const items = ref([
  { id: 'item1', name: 'Double XP (1h)', description: 'Earn 2x points in all mini-games for 1 hour.', price: 500, requiresTarget: false },
  { id: 'item2', name: 'Shield', description: 'Protect your guild from the next sabotage attempt.', price: 800, requiresTarget: false },
  { id: 'item3', name: 'Screen Shake', description: 'Cause minor earthquakes on target guild screens.', price: 300, requiresTarget: true },
  { id: 'item4', name: 'Invert Controls', description: 'Reverse keyboard inputs for target guild in games.', price: 600, requiresTarget: true },
]);

const guilds = ref([
  { id: 'g1', name: 'Iron Legion', rank: 1 },
  { id: 'g2', name: 'Neon Vortex', rank: 2 },
  { id: 'g3', name: 'Ember Squad', rank: 4 },
]);

const buyItem = async (item) => {
  if (userPoints.value >= item.price) {
     try {
       // Mock API call
       // await $fetch('/api/shop/buy', { method: 'POST', body: { itemId: item.id } })
       console.log('Purchased', item.name);
       userPoints.value -= item.price;
     } catch (e) {
       console.error("Purchase failed", e);
     }
  } else {
    alert('Not enough points');
  }
};

const selectSabotageTarget = (item) => {
  selectedItem.value = item;
  selectedTarget.value = null;
  showTargetModal.value = true;
};

const confirmSabotage = async () => {
  if (selectedTarget.value && userPoints.value >= selectedItem.value.price) {
    try {
      // Mock API call
      // await $fetch('/api/shop/sabotage', { method: 'POST', body: { itemId: selectedItem.value.id, targetGuildId: selectedTarget.value } })
      console.log('Sabotaged', selectedTarget.value, 'with', selectedItem.value.name);
      userPoints.value -= selectedItem.value.price;
      showTargetModal.value = false;
    } catch (e) {
      console.error("Sabotage failed", e);
    }
  }
};

// Client-side effect listener mock
onMounted(() => {
    // In real app, listen to Firebase RTDB here
    // import { getDatabase, ref as dbRef, onValue } from "firebase/database";
    // const db = getDatabase();
    // const guildRef = dbRef(db, 'sabotage/myGuildId');
    // onValue(guildRef, (snapshot) => {
    //   const data = snapshot.val();
    //   if(data && data.effect === 'invert') {
    //     document.body.style.filter = 'invert(100%)';
    //   }
    // });
});
</script>

<style>
/* Add generic animation classes that can be triggered by RTDB events */
@keyframes shake {
  0% { transform: translate(1px, 1px) rotate(0deg); }
  10% { transform: translate(-1px, -2px) rotate(-1deg); }
  20% { transform: translate(-3px, 0px) rotate(1deg); }
  30% { transform: translate(3px, 2px) rotate(0deg); }
  40% { transform: translate(1px, -1px) rotate(1deg); }
  50% { transform: translate(-1px, 2px) rotate(-1deg); }
  60% { transform: translate(-3px, 1px) rotate(0deg); }
  70% { transform: translate(3px, 1px) rotate(-1deg); }
  80% { transform: translate(-1px, -1px) rotate(1deg); }
  90% { transform: translate(1px, 2px) rotate(0deg); }
  100% { transform: translate(1px, -2px) rotate(-1deg); }
}

.sabotage-shake {
  animation: shake 0.5s;
  animation-iteration-count: infinite;
}

.sabotage-invert {
  filter: invert(100%);
}
</style>
