import { mount } from '@vue/test-utils';
import { describe, it, expect, vi } from 'vitest';
import BaseGameComponent from '../components/games/BaseGameComponent.vue';

describe('BaseGameComponent.vue', () => {
    it('renders the game header with initial score and time', () => {
        const wrapper = mount(BaseGameComponent, {
            props: { gameId: 'test_game', initialTime: 120 }
        });

        expect(wrapper.text()).toContain('Current Score');
        expect(wrapper.text()).toContain('0'); // Initial score
        expect(wrapper.text()).toContain('02:00'); // Initial time formatted
    });

    it('can start, pause, and end the game', async () => {
        vi.useFakeTimers();
        const wrapper = mount(BaseGameComponent, {
            props: { gameId: 'test_game', initialTime: 10 }
        });

        // Starts game
        wrapper.vm.startGame();
        expect(wrapper.vm.isGameOver).toBe(false);

        // Add score
        wrapper.vm.addScore(50);
        expect(wrapper.vm.score).toBe(50);

        // Advance time 2 seconds
        vi.advanceTimersByTime(2000);
        expect(wrapper.vm.timeLeft).toBe(8);

        // Pause
        wrapper.vm.togglePause();
        expect(wrapper.vm.isPaused).toBe(true);

        // Advance time 2 seconds while paused
        vi.advanceTimersByTime(2000);
        expect(wrapper.vm.timeLeft).toBe(8); // Should not decrease

        // Force end
        wrapper.vm.endGame();
        expect(wrapper.vm.isGameOver).toBe(true);

        vi.useRealTimers();
    });

    it('emits submit event with final score when submit button is clicked', async () => {
        const wrapper = mount(BaseGameComponent, {
            props: { gameId: 'test_game', initialTime: 10 }
        });

        wrapper.vm.startGame();
        wrapper.vm.addScore(100);
        wrapper.vm.endGame(); // Must be game over to submit

        await wrapper.vm.$nextTick(); // Wait for DOM update

        // Find and click the submit button
        const buttons = wrapper.findAll('button');
        const submitButton = buttons.find(b => b.text().includes('SUBMIT SCORE'));
        await submitButton.trigger('click');

        // Check emitted events
        expect(wrapper.emitted()).toHaveProperty('submit');
        expect(wrapper.emitted().submit[0]).toEqual([100]); // Payload should be the score
    });
});
