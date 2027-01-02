import { describe, expect, it } from 'vitest';
import { getWasmQuotaByteLength, loadWasmQuota } from './wasmQuota';

describe('wasmQuota isolated WebAssembly utility', () => {
  it('loads a valid compact WebAssembly module', async () => {
    expect(getWasmQuotaByteLength()).toBeGreaterThan(0);
    const wasm = await loadWasmQuota();
    expect(typeof wasm.calcPercent).toBe('function');
    expect(typeof wasm.calcRemaining).toBe('function');
  });

  it('calculates quota percentage accurately inside Wasm', async () => {
    const wasm = await loadWasmQuota();
    expect(wasm.calcPercent(25, 100)).toBe(25);
    expect(wasm.calcPercent(5, 10)).toBe(50);
    expect(wasm.calcPercent(10, 0)).toBe(0);
  });

  it('calculates remaining quota bytes without negative values', async () => {
    const wasm = await loadWasmQuota();
    expect(wasm.calcRemaining(20, 50)).toBe(30);
    expect(wasm.calcRemaining(60, 50)).toBe(0);
  });
});
