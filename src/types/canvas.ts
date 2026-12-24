export interface CanvasScene {
  elements: unknown[];
  appState: Record<string, unknown>;
  files: Record<string, unknown>;
}

export interface CanvasSummary {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export interface CanvasRecord extends CanvasSummary {
  scene: CanvasScene;
}
