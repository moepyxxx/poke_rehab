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

export class ItemGrassRenderer extends FieldObjectRenderer {
  field: Field;
  shadowGrassImage: HTMLCanvasElement;

  constructor(
    canvas: HTMLCanvasElement,
    ctx: CanvasRenderingContext2D,
    fieldObject: FieldObject,
    field: Field,
  ) {
    super(canvas, ctx, fieldObject);
    this.field = field;
    this.shadowGrassImage = this.createShadowGrass();
  }

  private createShadowGrass() {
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
      image.data[i] *= 0.5; // R
      image.data[i + 1] *= 0.5; // G
      image.data[i + 2] *= 0.5; // B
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
      this.ctx.drawImage(
        this.shadowGrassImage,
        offsetX ? x - offsetX : x,
        offsetY ? y - offsetY : y,
        this.canvas.width / VISIBLE_FIELD_TILE_SIZE_PER_CANVAS,
        this.canvas.height / VISIBLE_FIELD_TILE_SIZE_PER_CANVAS,
      );
      return;
    }

    this.ctx.drawImage(
      this.fieldObject.image,
      offsetX ? x - offsetX : x,
      offsetY ? y - offsetY : y,
      this.canvas.width / VISIBLE_FIELD_TILE_SIZE_PER_CANVAS,
      this.canvas.height / VISIBLE_FIELD_TILE_SIZE_PER_CANVAS,
    );
  }
}
