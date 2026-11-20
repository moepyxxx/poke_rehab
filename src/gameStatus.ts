export type Scene = "expedition" | "battle";

export class GameStatus {
  scene: Scene;

  constructor(scene: Scene) {
    this.scene = scene;
  }
}
