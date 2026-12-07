import type { Field } from "../field";
import type { GameStatus } from "../gameStatus";
import { FieldRenderer } from "./fieldRenderer";
import { Renderer } from "./renderer";

export class MainRenderer extends Renderer {
  fieldRenderer: FieldRenderer;
  gameStatus: GameStatus;

  constructor(
    canvas: HTMLCanvasElement,
    ctx: CanvasRenderingContext2D,
    field: Field,
    gameStatus: GameStatus,
  ) {
    super(canvas, ctx);
    this.fieldRenderer = new FieldRenderer(canvas, ctx, field);
    this.gameStatus = gameStatus;
  }

  draw(timestamp: number) {
    this.init();

    if (this.gameStatus.getScene() === "expedition") {
      this.fieldRenderer.draw(timestamp);
      return;
    }

    // TODO: バトルのレンダー
    this.ctx.fillStyle = "#eee";
    this.ctx.fillRect(0, 0, 200, 200);
  }
}
