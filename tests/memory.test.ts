import { mount } from '@vue/test-utils';
import { describe, it, expect, vi } from 'vitest';
import MemoryMatch from '../components/games/MemoryMatch.vue';

describe('MemoryMatch Component', () => {
    it('initializes a 4x4 grid correctly', () => {
        const wrapper = mount(MemoryMatch);
        const vm = wrapper.vm as any;

        expect(vm.cards.length).toBe(16);
        expect(vm.moves).toBe(0);
        expect(wrapper.text()).toContain('MOVES');
    });

    it('flips a card and starts game', async () => {
        const wrapper = mount(MemoryMatch);
        const vm = wrapper.vm as any;

        await vm.flipCard(vm.cards[0]);

        expect(vm.cards[0].isFlipped).toBe(true);
        expect(wrapper.emitted()).toHaveProperty('start');
    });

    it('handles a match correctly', async () => {
        const wrapper = mount(MemoryMatch);
        const vm = wrapper.vm as any;

        // Force a known deck state for testing
        vm.cards[0].icon = '🚀';
        vm.cards[1].icon = '🚀';

        await vm.flipCard(vm.cards[0]);
        await vm.flipCard(vm.cards[1]);

        expect(vm.cards[0].isMatched).toBe(true);
        expect(vm.cards[1].isMatched).toBe(true);
        expect(vm.moves).toBe(1);
        expect(vm.matches).toBe(1);
        expect(wrapper.emitted()).toHaveProperty('score');
    });

    it('flips cards back on mismatch after delay', async () => {
        vi.useFakeTimers();
        const wrapper = mount(MemoryMatch);
        const vm = wrapper.vm as any;

        vm.cards[0].icon = '🚀';
        vm.cards[1].icon = '👽';

        await vm.flipCard(vm.cards[0]);
        await vm.flipCard(vm.cards[1]);

        expect(vm.cards[0].isFlipped).toBe(true);
        expect(vm.cards[1].isFlipped).toBe(true);
        expect(vm.isLocked).toBe(true);

        // Fast forward 800ms
        vi.advanceTimersByTime(800);

        expect(vm.cards[0].isFlipped).toBe(false);
        expect(vm.cards[1].isFlipped).toBe(false);
        expect(vm.isLocked).toBe(false);

        vi.useRealTimers();
    });
});
