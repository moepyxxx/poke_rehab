import { VISIBLE_FIELD_TILE_SIZE_PER_CANVAS } from "../constants/field_tile";
import { easeInOutCubic, soften } from "../easing";
import type { Field } from "../field";
import { ItemGrass, type FieldObject } from "../fieldObject";
import { EncounterRenderer } from "./encounterRenderer";
import { FieldObjectRenderer, ItemGrassRenderer } from "./fieldObjectRenderer";
import { HeroRenderer } from "./heroRenderer";
import { Renderer } from "./renderer";
import { SerifRenderer } from "./serifRenderer";

export class FieldRenderer extends Renderer {
  field: Field;
  heroRenderer: HeroRenderer;
  serifRenderer: SerifRenderer;
  encounterRenderer: EncounterRenderer;
  fieldObjectRenderers: FieldObjectRenderer[];

  constructor(
    canvas: HTMLCanvasElement,
    ctx: CanvasRenderingContext2D,
    field: Field,
  ) {
    super(canvas, ctx);
    this.field = field;
    this.heroRenderer = new HeroRenderer(canvas, ctx, field.hero);
    this.serifRenderer = new SerifRenderer(canvas, ctx, field);
    this.encounterRenderer = new EncounterRenderer(canvas, ctx, field);
    this.fieldObjectRenderers = this.createObjectRenderers();
  }

  draw(timestamp: number) {
    const visibleObjects = this.field.createVisibleObject();

    if (this.field.serif.length > 0) {
      this.drawFieldWithoutAnimation(visibleObjects);
      this.heroRenderer.draw();
      this.serifRenderer.draw(timestamp);
      return;
    }

    if (this.field.encounterAnimation.isProgress()) {
      this.drawFieldWithoutAnimation(visibleObjects);
      this.heroRenderer.draw();
      this.encounterRenderer.draw(timestamp);

      return;
    }

    if (this.field.change === null) {
      this.drawFieldWithoutAnimation(visibleObjects);
      this.heroRenderer.draw();
      return;
    }

    this.drawFieldWithAnimation(visibleObjects, timestamp);
    this.field.moveAnimation.progress(timestamp) < 0.5
      ? this.heroRenderer.draw("FIRST")
      : this.heroRenderer.draw("SECOND");
  }

  private drawFieldWithoutAnimation(fieldObjects: FieldObject[]) {
    this.ctx.save();
    this.drawFieldObjects(fieldObjects);
    this.ctx.restore();
  }

  private drawFieldWithAnimation(
    fieldObjects: FieldObject[],
    timestamp: number,
  ) {
    const easeInOutProgress = soften(
      easeInOutCubic,
      0.3,
    )(this.field.moveAnimation.progress(timestamp));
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
            (1 - easeInOutProgress);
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
            (1 - easeInOutProgress)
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
            (1 - easeInOutProgress);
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
            (1 - easeInOutProgress)
          );
        }
        break;
    }

    const objects = [...fieldObjects, ...added];

    this.ctx.save();
    this.ctx.translate(...translate);
    this.drawFieldObjects(objects, timestamp);
    this.ctx.restore();
  }

  private drawFieldObjects(objects: FieldObject[], timestamp?: number) {
    this.fieldObjectRenderers
      .filter((renderer) => objects.includes(renderer.fieldObject))
      .forEach((renderer) =>
        renderer.draw(
          this.calculateXPosition(this.field.xPoint),
          this.calculateYPosition(this.field.yPoint),
          timestamp,
        ),
      );
  }

  private createObjectRenderers(): FieldObjectRenderer[] {
    return this.field.objects.map((fieldObject) => {
      if (fieldObject instanceof ItemGrass)
        return new ItemGrassRenderer(
          this.canvas,
          this.ctx,
          fieldObject,
          this.field,
        );
      return new FieldObjectRenderer(this.canvas, this.ctx, fieldObject);
    });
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
