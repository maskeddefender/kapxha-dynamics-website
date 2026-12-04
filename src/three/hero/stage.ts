/** Renderer, scene and camera. The drawing materials do their own shading, so there are no lights. */
import { PerspectiveCamera, Scene, WebGLRenderer } from "three";

/**
 * @param allowSoftware accept software-rendered WebGL (used by tests and still captures)
 * @returns null when WebGL is unavailable or too slow, so the caller can show a still image
 */
export function createStage(canvas: HTMLCanvasElement, allowSoftware: boolean) {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
      // software-rendered WebGL is too slow to animate: fall back to the still image
      failIfMajorPerformanceCaveat: !allowSoftware,
    });
  } catch {
    return null;
  }

  const scene = new Scene();
  const camera = new PerspectiveCamera(36, 1, 0.1, 120);

  const dispose = () => {
    renderer.dispose();
    renderer.forceContextLoss();
  };

  return { renderer, scene, camera, dispose };
}
