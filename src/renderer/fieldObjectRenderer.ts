import {
  HERO_TILE_OFFSET,
  VISIBLE_FIELD_TILE_SIZE_PER_CANVAS,
} from "../constants/field_tile";
import { Field } from "../field";
import type { FieldObject } from "../fieldObject";
import { Renderer } from "./renderer";

export class FieldObjectRenderer extends Renderer {
  fieldObject: FieldObject;

  constructor(
    canvas: HTMLCanvasElement,
    ctx: CanvasRenderingContext2D,
    fieldObject: FieldObject,
  ) {
    super(canvas, ctx);
    this.fieldObject = fieldObject;
  }

  getX() {
    return (
      this.fieldObject.xPoint *
      (this.canvas.width / VISIBLE_FIELD_TILE_SIZE_PER_CANVAS)
    );
  }

  getY() {
    return (
      this.fieldObject.yPoint *
      (this.canvas.height / VISIBLE_FIELD_TILE_SIZE_PER_CANVAS)
    );
  }

  draw(offsetX?: number, offsetY?: number, timestamp?: number) {
    const x = this.getX();
    const y = this.getY();

    this.ctx.drawImage(
      this.fieldObject.image,
      offsetX ? x - offsetX : x,
      offsetY ? y - offsetY : y,
      this.canvas.width / VISIBLE_FIELD_TILE_SIZE_PER_CANVAS,
      this.canvas.height / VISIBLE_FIELD_TILE_SIZE_PER_CANVAS,
    );
  }
}

const SHADOW_FACTOR = 0.5;
const SHADOW_PROGRESS_ROUND = 10;
export class ItemGrassRenderer extends FieldObjectRenderer {
  field: Field;
  shadowGrassImage: HTMLCanvasElement;
  roundedProgress: number = 1;

  constructor(
    canvas: HTMLCanvasElement,
    ctx: CanvasRenderingContext2D,
    fieldObject: FieldObject,
    field: Field,
  ) {
    super(canvas, ctx, fieldObject);
    this.field = field;
    this.shadowGrassImage = this.createShadowGrass(SHADOW_FACTOR);
  }

  private createShadowGrass(factor: number) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height =
      this.canvas.width / VISIBLE_FIELD_TILE_SIZE_PER_CANVAS;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(
      this.fieldObject.image,
      0,
      0,
      this.canvas.width / VISIBLE_FIELD_TILE_SIZE_PER_CANVAS,
      this.canvas.height / VISIBLE_FIELD_TILE_SIZE_PER_CANVAS,
    );
    const image = ctx.getImageData(
      0,
      0,
      this.canvas.width / VISIBLE_FIELD_TILE_SIZE_PER_CANVAS,
      this.canvas.height / VISIBLE_FIELD_TILE_SIZE_PER_CANVAS,
    );
    for (let i = 0; i < image.data.length; i += 4) {
      image.data[i] *= factor; // R
      image.data[i + 1] *= factor; // G
      image.data[i + 2] *= factor; // B
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  draw(offsetX?: number, offsetY?: number, timestamp?: number) {
    const x = this.getX();
    const y = this.getY();

    if (
      this.fieldObject.xPoint === this.field.xPoint + HERO_TILE_OFFSET &&
      this.fieldObject.yPoint === this.field.yPoint + HERO_TILE_OFFSET
    ) {
      if (timestamp) {
        if (!this.fieldObject.animation) {
          this.drawShadowGrassImage(
            offsetX ? x - offsetX : x,
            offsetY ? y - offsetY : y,
          );
          console.error(
            "[error] タイムスタンプが渡されているがアニメーションが存在しません",
          );
          return;
        }
        const roundedProgress =
          Math.round(
            this.fieldObject.animation.progress(timestamp) *
              SHADOW_PROGRESS_ROUND,
          ) / SHADOW_PROGRESS_ROUND;

        if (this.roundedProgress !== roundedProgress) {
          const factor = 1 - SHADOW_FACTOR * roundedProgress;
          this.roundedProgress = roundedProgress;
          this.shadowGrassImage = this.createShadowGrass(factor);
        }

        this.drawShadowGrassImage(
          offsetX ? x - offsetX : x,
          offsetY ? y - offsetY : y,
        );
        return;
      }

      if (this.fieldObject.animation) {
        this.fieldObject.animation = null;
        this.shadowGrassImage = this.createShadowGrass(SHADOW_FACTOR);
        this.roundedProgress = 1;
      }

      this.drawShadowGrassImage(
        offsetX ? x - offsetX : x,
        offsetY ? y - offsetY : y,
      );
      return;
    }

    super.draw(offsetX, offsetY);
  }

  private drawShadowGrassImage(x: number, y: number) {
    this.ctx.drawImage(
      this.shadowGrassImage,
      x,
      y,
      this.canvas.width / VISIBLE_FIELD_TILE_SIZE_PER_CANVAS,
      this.canvas.height / VISIBLE_FIELD_TILE_SIZE_PER_CANVAS,
    );
  }
}
