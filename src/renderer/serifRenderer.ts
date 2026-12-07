import type { Field } from "../field";
import { Renderer } from "./renderer";

export class SerifRenderer extends Renderer {
  field: Field;

  constructor(
    canvas: HTMLCanvasElement,
    ctx: CanvasRenderingContext2D,
    field: Field,
  ) {
    super(canvas, ctx);
    this.field = field;
  }

  draw(timestamp: number) {
    const serifLineOffset = this.canvas.width / 20;
    const serifInnerOffset = serifLineOffset / 4;
    const serifHeight = this.canvas.height / 3.5;
    this.ctx.save();

    this.ctx.fillStyle = "	#EEE";
    this.ctx.strokeStyle = "#000";
    this.ctx.lineJoin = "round";
    this.ctx.lineWidth = serifInnerOffset;

    this.ctx.beginPath();
    this.ctx.rect(
      serifLineOffset,
      this.canvas.height - serifLineOffset - serifHeight,
      this.canvas.width - serifLineOffset * 2,
      serifHeight,
    );
    this.ctx.fill();
    this.ctx.stroke();

    this.ctx.beginPath();
    this.ctx.rect(
      serifLineOffset + serifInnerOffset * 2,
      this.canvas.height - serifLineOffset - serifHeight + serifInnerOffset * 2,
      this.canvas.width - serifLineOffset * 2 - serifInnerOffset * 4,
      serifHeight - serifInnerOffset * 4,
    );
    this.ctx.stroke();

    const serifCount = Math.floor(
      this.field.serif[0].length *
        this.field.serifAnimation.progress(timestamp),
    );
    const serif = this.field.serif[0].slice(0, serifCount);

    this.drawSerifParagraph(
      serif,
      serifLineOffset,
      serifInnerOffset,
      serifHeight,
    );
    this.ctx.restore();
  }

  private drawSerifParagraph(
    serif: string,
    serifLineOffset: number,
    serifInnerOffset: number,
    serifHeight: number,
  ) {
    const MAX_TEXT_NUM = 18;
    function chunkString(str: string): string[] {
      const result: string[] = [];

      for (let i = 0; i < str.length; i += MAX_TEXT_NUM) {
        result.push(str.slice(i, i + MAX_TEXT_NUM));
      }

      return result;
    }

    const chunkedSerifs = chunkString(serif);
    this.ctx.font = "bold 12px sans-serif";
    this.ctx.fillStyle = "#000";
    for (let i = 0; i < chunkedSerifs.length; i++) {
      this.ctx.fillText(
        chunkedSerifs[i],
        serifLineOffset + serifInnerOffset * 6,
        this.canvas.height -
          serifLineOffset -
          serifHeight +
          serifInnerOffset * 10 +
          (i * serifHeight) / 4,
      );
    }
  }
}
