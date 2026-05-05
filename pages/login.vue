<template>
  <div class="min-h-screen bg-[#0b1326] flex items-center justify-center p-4">
    <div class="w-full max-w-md bg-[#171f33] p-8 rounded-lg border border-[#3c494c] shadow-[0_0_15px_rgba(34,211,238,0.1)]">
      <h1 class="text-3xl font-bold text-center text-[#22d3ee] mb-8 tracking-widest" style="font-family: 'Space Grotesk', sans-serif;">NEON_CORE</h1>

      <div v-if="isForceChangePassword">
        <h2 class="text-xl font-semibold text-[#c4abff] mb-2 text-center" style="font-family: 'Space Grotesk', sans-serif;">SECURITY PROTOCOL</h2>
        <p class="text-sm text-[#bbc9cd] text-center mb-6" style="font-family: 'Inter', sans-serif;">This is your first login. Please establish a new access key to continue.</p>

        <form @submit.prevent="handlePasswordChange">
          <div class="mb-4">
            <label class="block text-xs font-bold text-[#dae2fd] uppercase tracking-wider mb-2" style="font-family: 'Space Grotesk', sans-serif;">New Access Key</label>
            <input v-model="newPassword" type="password" class="w-full bg-[#060e20] text-[#dae2fd] border border-[#859397] rounded px-4 py-3 focus:outline-none focus:border-[#c4abff] focus:ring-1 focus:ring-[#c4abff] transition-colors" required>
          </div>
          <div class="mb-6">
            <label class="block text-xs font-bold text-[#dae2fd] uppercase tracking-wider mb-2" style="font-family: 'Space Grotesk', sans-serif;">Confirm Access Key</label>
            <input v-model="confirmPassword" type="password" class="w-full bg-[#060e20] text-[#dae2fd] border border-[#859397] rounded px-4 py-3 focus:outline-none focus:border-[#c4abff] focus:ring-1 focus:ring-[#c4abff] transition-colors" required>
          </div>
          <button type="submit" class="w-full bg-[#8b5cf6] text-[#ffffff] font-bold py-3 rounded transition-all hover:bg-[#c4abff] hover:text-[#3c0091] shadow-[0_0_10px_rgba(139,92,246,0.5)]" style="font-family: 'Space Grotesk', sans-serif;">UPDATE & PROCEED</button>
        </form>
      </div>

      <div v-else>
        <form @submit.prevent="handleLogin">
          <div class="mb-4">
            <label class="block text-xs font-bold text-[#dae2fd] uppercase tracking-wider mb-2" style="font-family: 'Space Grotesk', sans-serif;">System ID</label>
            <input v-model="email" type="email" class="w-full bg-[#060e20] text-[#dae2fd] border border-[#859397] rounded px-4 py-3 focus:outline-none focus:border-[#22d3ee] focus:ring-1 focus:ring-[#22d3ee] transition-colors" required>
          </div>
          <div class="mb-6">
            <label class="block text-xs font-bold text-[#dae2fd] uppercase tracking-wider mb-2" style="font-family: 'Space Grotesk', sans-serif;">Access Key</label>
            <input v-model="password" type="password" class="w-full bg-[#060e20] text-[#dae2fd] border border-[#859397] rounded px-4 py-3 focus:outline-none focus:border-[#22d3ee] focus:ring-1 focus:ring-[#22d3ee] transition-colors" required>
          </div>
          <button type="submit" class="w-full bg-[#22d3ee] text-[#00363e] font-bold py-3 rounded transition-all hover:bg-[#8aebff] hover:shadow-[0_0_15px_rgba(34,211,238,0.8)]" style="font-family: 'Space Grotesk', sans-serif;">INITIALIZE SESSION</button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const email = ref('');
const password = ref('');
const newPassword = ref('');
const confirmPassword = ref('');

// Simulated state for demonstration
const isForceChangePassword = ref(false);

const handleLogin = () => {
  // Mock login logic
  console.log('Logging in with', email.value);
  // Check if first login (mocked)
  if (password.value === 'default') {
    isForceChangePassword.value = true;
  } else {
    // Proceed to dashboard
    console.log('Session Initialized');
  }
};

const handlePasswordChange = () => {
  if (newPassword.value === confirmPassword.value) {
    console.log('Password updated successfully');
    isForceChangePassword.value = false;
    // Proceed to dashboard
  } else {
    alert('Access keys do not match.');
  }
};
</script>
