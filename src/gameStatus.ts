export type Scene = "expedition" | "battle";

export class GameStatus {
  private scene: Scene;

  constructor(scene: Scene) {
    this.scene = scene;
  }

  getScene() {
    return this.scene;
  }

  startBattle() {
    this.scene = "battle";
  }

  endBattle() {
    this.scene = "expedition";
  }
}
