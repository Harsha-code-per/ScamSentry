// @vitest-environment jsdom
import { render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HeroParticleCanvas } from '../../src/client/components/layout/HeroParticleCanvas.js';

describe('HeroParticleCanvas', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('draws particle vortex frames onto a 2D canvas context and cleans up on unmount', () => {
    const clearRect = vi.fn();
    const beginPath = vi.fn();
    const arc = vi.fn();
    const fill = vi.fn();
    const setTransform = vi.fn();

    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      clearRect,
      beginPath,
      arc,
      fill,
      setTransform,
      fillStyle: '',
    } as unknown as CanvasRenderingContext2D);

    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      cb(16);
      return 1;
    });
    const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => undefined);

    const { unmount } = render(<HeroParticleCanvas />);
    expect(setTransform).toHaveBeenCalled();
    expect(clearRect).toHaveBeenCalled();
    expect(arc).toHaveBeenCalled();
    expect(fill).toHaveBeenCalled();

    unmount();
    expect(cancelSpy).toHaveBeenCalledWith(1);
  });
});
