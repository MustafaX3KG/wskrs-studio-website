import { Component, type ReactNode } from "react";

/** Renders `children` (a 3D canvas); if anything inside throws — e.g. a WebGL
 * or texture failure — it swaps to `fallback` instead of crashing the route. */
export class CanvasBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override componentDidCatch(error: unknown) {
    console.warn("3D canvas failed, using fallback:", error);
  }

  override render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
