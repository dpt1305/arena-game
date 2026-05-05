<template>
  <div class="min-h-screen bg-[#0b1326] flex items-center justify-center p-4">
    <div class="w-full max-w-2xl bg-[#171f33] p-8 rounded-lg border border-[#3c494c] shadow-[0_0_15px_rgba(34,211,238,0.1)]">
      <h1 class="text-4xl font-bold text-center text-[#22d3ee] mb-8 tracking-widest" style="font-family: 'Space Grotesk', sans-serif;">G-ARENA DASHBOARD</h1>
      <p class="text-center text-[#bbc9cd] mb-8" style="font-family: 'Inter', sans-serif;">Welcome to the Gamification Platform. The master dashboard logic will be integrated here.</p>

      <div class="flex justify-center gap-4">
        <NuxtLink to="/login" class="bg-[#22d3ee] text-[#00363e] font-bold py-2 px-6 rounded transition-all hover:bg-[#8aebff] hover:shadow-[0_0_15px_rgba(34,211,238,0.8)]" style="font-family: 'Space Grotesk', sans-serif;">LOGIN</NuxtLink>
        <NuxtLink to="/shop" class="bg-[#8b5cf6] text-[#ffffff] font-bold py-2 px-6 rounded transition-all hover:bg-[#c4abff] hover:text-[#3c0091] shadow-[0_0_10px_rgba(139,92,246,0.5)]" style="font-family: 'Space Grotesk', sans-serif;">SHOP</NuxtLink>
      </div>
    </div>
  </div>
</template>
