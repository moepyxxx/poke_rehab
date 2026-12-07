import { VISIBLE_FIELD_TILE_SIZE_PER_CANVAS } from "../constants/field_tile";
import type { Field } from "../field";
import { Renderer } from "./renderer";

export class EncounterRenderer extends Renderer {
  field: Field;
  tileNum: number = VISIBLE_FIELD_TILE_SIZE_PER_CANVAS * 5;
  tiles: [number, number][] = [];
  tileCreatedTimestamp: number | null = null;

  constructor(
    canvas: HTMLCanvasElement,
    ctx: CanvasRenderingContext2D,
    field: Field,
  ) {
    super(canvas, ctx);
    this.field = field;
  }

  draw(timestamp: number) {
    function shuffle<T>(items: readonly T[]): T[] {
      const result = [...items];

      for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
      }

      return result;
    }

    if (
      (this.field.encounterAnimation.isProgress() && this.tiles.length === 0) ||
      (this.tileCreatedTimestamp !== null &&
        this.field.encounterAnimation.startedAt !== this.tileCreatedTimestamp)
    ) {
      const range = Array.from({ length: this.tileNum }, (_, i) => i);
      const tiles = shuffle(
        range.flatMap((y) => range.map((x): [number, number] => [x, y])),
      );
      this.tiles = tiles;
      this.tileCreatedTimestamp = timestamp;
    }

    for (
      let i = 0;
      i < this.tiles.length * this.field.encounterAnimation.progress(timestamp);
      i++
    ) {
      const tile = this.tiles[i];

      const width = this.canvas.width / this.tileNum;
      const height = this.canvas.height / this.tileNum;
      const x = width * tile[0];
      const y = height * tile[1];
      this.ctx.fillStyle = "#0C090A";
      this.ctx.fillRect(x, y, width, height);
    }
  }
}
