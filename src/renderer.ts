import { VISIBLE_FIELD_TILE_SIZE_PER_CANVAS } from "./constants/field_tile";
import type { Field, FieldObject } from "./field";
import type { Hero } from "./human";

abstract class Renderer {
  ctx: CanvasRenderingContext2D;
  canvas: HTMLCanvasElement;

  constructor(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
    this.canvas = canvas;
    this.ctx = ctx;
  }

  init() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }
}

export class FieldRenderer extends Renderer {
  animationSpeed: number = 5;
  animationStartTime: number | null = null;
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
    const visibleObjects = [];

    for (
      let xi = this.field.xPoint;
      xi < this.field.xPoint + VISIBLE_FIELD_TILE_SIZE_PER_CANVAS;
      xi++
    ) {
      for (
        let yi = this.field.yPoint;
        yi < this.field.yPoint + VISIBLE_FIELD_TILE_SIZE_PER_CANVAS;
        yi++
      ) {
        visibleObjects.push(
          ...this.field.objects.filter(
            (obj) => obj.xPoint === xi && obj.yPoint === yi,
          ),
        );
      }
    }

    if (this.field.change === null) {
      this.drawFieldObjects(visibleObjects);
      this.field.markChangeAsDone();
      this.animationStartTime = null;
      return;
    }

    if (this.field.change && this.animationStartTime === null) {
      this.animationStartTime = timestamp;
    }

    if (this.animationStartTime === null) {
      throw Error("コードおかしい");
    }

    const elapsed = timestamp - this.animationStartTime;
    const progress = elapsed / this.animationSpeed / 100;

    if (progress > 1) {
      this.drawFieldWithoutAnimation(visibleObjects);
      return;
    }

    this.drawFieldWithAnimation(visibleObjects, progress);
  }

  private drawFieldWithoutAnimation(fieldObjects: FieldObject[]) {
    this.animationStartTime = null;
    this.field.markChangeAsDone();
    this.ctx.save();
    this.drawFieldObjects(fieldObjects);
    this.ctx.restore();
  }

  private drawFieldWithAnimation(
    fieldObjects: FieldObject[],
    progress: number,
  ) {
    const added = [];
    const translate: [number, number] = [0, 0];
    switch (this.field.change) {
      case "right":
        for (
          let yi = this.field.yPoint;
          yi < this.field.yPoint + VISIBLE_FIELD_TILE_SIZE_PER_CANVAS;
          yi++
        ) {
          added.push(
            ...this.field.objects.filter(
              (obj) =>
                obj.xPoint === this.field.xPoint - 1 && obj.yPoint === yi,
            ),
          );
          translate[0] =
            (this.canvas.width / VISIBLE_FIELD_TILE_SIZE_PER_CANVAS) *
            (1 - progress);
        }
        break;
      case "left":
        for (
          let yi = this.field.yPoint;
          yi < this.field.yPoint + VISIBLE_FIELD_TILE_SIZE_PER_CANVAS;
          yi++
        ) {
          added.push(
            ...this.field.objects.filter(
              (obj) =>
                obj.xPoint ===
                  this.field.xPoint + VISIBLE_FIELD_TILE_SIZE_PER_CANVAS &&
                obj.yPoint === yi,
            ),
          );
          translate[0] = -(
            (this.canvas.width / VISIBLE_FIELD_TILE_SIZE_PER_CANVAS) *
            (1 - progress)
          );
        }
        break;
      case "below":
        for (
          let xi = this.field.xPoint;
          xi < this.field.xPoint + VISIBLE_FIELD_TILE_SIZE_PER_CANVAS;
          xi++
        ) {
          added.push(
            ...this.field.objects.filter(
              (obj) =>
                obj.yPoint === this.field.yPoint - 1 && obj.xPoint === xi,
            ),
          );
          translate[1] =
            (this.canvas.height / VISIBLE_FIELD_TILE_SIZE_PER_CANVAS) *
            (1 - progress);
        }
        break;
      case "above":
        for (
          let xi = this.field.xPoint;
          xi < this.field.xPoint + VISIBLE_FIELD_TILE_SIZE_PER_CANVAS;
          xi++
        ) {
          added.push(
            ...this.field.objects.filter(
              (obj) =>
                obj.yPoint ===
                  this.field.yPoint + VISIBLE_FIELD_TILE_SIZE_PER_CANVAS &&
                obj.xPoint === xi,
            ),
          );
          translate[1] = -(
            (this.canvas.height / VISIBLE_FIELD_TILE_SIZE_PER_CANVAS) *
            (1 - progress)
          );
        }
        break;
    }

    const objects = [...fieldObjects, ...added];

    this.ctx.save();
    this.ctx.translate(...translate);
    this.drawFieldObjects(objects);
    this.ctx.restore();
  }

  private drawFieldObjects(objects: FieldObject[]) {
    objects.forEach((obj) => {
      this.drawFieldObject(
        obj,
        this.calculateXPosition(this.field.xPoint),
        this.calculateYPosition(this.field.yPoint),
      );
    });
  }

  private drawFieldObject(
    fieldObject: FieldObject,
    offsetX?: number,
    offsetY?: number,
  ) {
    const x =
      fieldObject.xPoint *
      (this.canvas.width / VISIBLE_FIELD_TILE_SIZE_PER_CANVAS);
    const y =
      fieldObject.yPoint *
      (this.canvas.height / VISIBLE_FIELD_TILE_SIZE_PER_CANVAS);

    this.ctx.drawImage(
      fieldObject.image,
      offsetX ? x - offsetX : x,
      offsetY ? y - offsetY : y,
      this.canvas.width / VISIBLE_FIELD_TILE_SIZE_PER_CANVAS,
      this.canvas.height / VISIBLE_FIELD_TILE_SIZE_PER_CANVAS,
    );
  }

  private calculateXPosition(xPosition: number) {
    return xPosition * (this.canvas.width / VISIBLE_FIELD_TILE_SIZE_PER_CANVAS);
  }

  private calculateYPosition(yPosition: number) {
    return (
      yPosition * (this.canvas.height / VISIBLE_FIELD_TILE_SIZE_PER_CANVAS)
    );
  }
}

class HeroRenderer extends Renderer {
  hero: Hero;
  constructor(
    canvas: HTMLCanvasElement,
    ctx: CanvasRenderingContext2D,
    hero: Hero,
  ) {
    super(canvas, ctx);
    this.hero = hero;
  }

  draw() {
    let img;
    switch (this.hero.direction) {
      case "above":
        img = this.hero.aboveImage;
        break;
      case "below":
        img = this.hero.belowImage;
        break;
      case "left":
        img = this.hero.leftImage;
        break;
      case "right":
        img = this.hero.rightImage;
        break;
    }

    this.ctx.drawImage(
      img,
      (this.canvas.width / VISIBLE_FIELD_TILE_SIZE_PER_CANVAS) * 2,
      (this.canvas.height / VISIBLE_FIELD_TILE_SIZE_PER_CANVAS) * 2,
      this.canvas.width / VISIBLE_FIELD_TILE_SIZE_PER_CANVAS,
      this.canvas.height / VISIBLE_FIELD_TILE_SIZE_PER_CANVAS,
    );
  }
}

export class MainRenderer extends Renderer {
  animationSpeed: number = 5;
  animationStartTime: number | null = null;
  heroRenderer: HeroRenderer;
  fieldRenderer: FieldRenderer;

  constructor(
    canvas: HTMLCanvasElement,
    ctx: CanvasRenderingContext2D,
    hero: Hero,
    field: Field,
  ) {
    super(canvas, ctx);
    this.heroRenderer = new HeroRenderer(canvas, ctx, hero);
    this.fieldRenderer = new FieldRenderer(canvas, ctx, field);
  }

  draw(timestamp: number) {
    this.init();
    this.fieldRenderer.draw(timestamp);
    this.heroRenderer.draw();
  }
}
