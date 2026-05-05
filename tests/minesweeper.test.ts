import { mount } from '@vue/test-utils';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Minesweeper from '../components/games/Minesweeper.vue';

describe('Minesweeper Component', () => {
  it('initializes grid correctly', () => {
    const wrapper = mount(Minesweeper);
    const vm = wrapper.vm as any;

    expect(vm.grid.length).toBe(9);
    expect(vm.grid[0].length).toBe(9);
    expect(wrapper.text()).toContain('BUGS_LEFT: 10');
  });

  it('reveals cells and emits start on first click', async () => {
    const wrapper = mount(Minesweeper);
    const vm = wrapper.vm as any;

    await vm.revealCell(0, 0);

    expect(vm.grid[0][0].isRevealed).toBe(true);
    expect(vm.grid[0][0].isMine).toBe(false); // First click is always safe
    expect(wrapper.emitted()).toHaveProperty('start');
  });

  it('can place and remove flags', async () => {
    const wrapper = mount(Minesweeper);
    const vm = wrapper.vm as any;

    // Need to click once to start game before flagging is allowed
    await vm.revealCell(0, 0);

    // Try to flag an unrevealed cell
    let targetR = 8;
    let targetC = 8;
    // Find an unrevealed cell
    for(let r=0; r<9; r++) {
        for(let c=0; c<9; c++) {
            if(!vm.grid[r][c].isRevealed) {
                targetR = r;
                targetC = c;
                break;
            }
        }
    }

    await vm.toggleFlag(targetR, targetC);
    expect(vm.grid[targetR][targetC].isFlagged).toBe(true);

    await vm.toggleFlag(targetR, targetC);
    expect(vm.grid[targetR][targetC].isFlagged).toBe(false);
  });

  it('ends game and emits score on mine hit', async () => {
      const wrapper = mount(Minesweeper);
      const vm = wrapper.vm as any;

      await vm.revealCell(0, 0); // Start

      // Find a mine
      let mineR = 0;
      let mineC = 0;
      for(let r=0; r<9; r++) {
          for(let c=0; c<9; c++) {
              if(vm.grid[r][c].isMine) {
                  mineR = r;
                  mineC = c;
                  break;
              }
          }
      }

      await vm.revealCell(mineR, mineC);

      expect(vm.isGameOver).toBe(true);
      expect(wrapper.emitted()).toHaveProperty('end');
      expect(wrapper.emitted()).toHaveProperty('score');
  });
});
