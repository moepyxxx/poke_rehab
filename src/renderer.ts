import { VISIBLE_FIELD_TILE_SIZE_PER_CANVAS } from "./constants/field_tile";
import type { Field, FieldObject } from "./field";
import type { GameStatus, Scene } from "./gameStatus";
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

  encounterTileNum: number = VISIBLE_FIELD_TILE_SIZE_PER_CANVAS * 5;
  encounterTiles: [number, number][] = [];
  encounterAnimationSpeed: number = 15;
  encounterAnimationStartTime: number | null = null;

  constructor(
    canvas: HTMLCanvasElement,
    ctx: CanvasRenderingContext2D,
    field: Field,
  ) {
    super(canvas, ctx);
    this.field = field;
  }

  draw(timestamp: number) {
    const visibleObjects = this.createVisibleObject();

    if (this.field.isEncountingPokemon) {
      this.drawFieldWithoutAnimation(visibleObjects);
      this.drawEncountingPokemonAnimation(timestamp);

      if (this.field.isEncounterPokemon) {
        this.ctx.fillStyle = "#0C090A";
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      }

      return;
    }

    if (this.field.change === null) {
      this.drawFieldWithoutAnimation(visibleObjects);
      return;
    }

    if (!this.animationStartTime) {
      this.animationStartTime = timestamp;
    }

    const elapsed = timestamp - this.animationStartTime;
    const progress = elapsed / this.animationSpeed / 100;

    if (progress > 1) {
      this.animationStartTime = null;
      this.field.markChangeAsDone();
      this.drawFieldWithoutAnimation(visibleObjects);
    } else {
      this.drawFieldWithAnimation(visibleObjects, progress);
    }
  }

  private createVisibleObject() {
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

    return visibleObjects;
  }

  private drawEncountingPokemonAnimation(timestamp: number) {
    function shuffle<T>(items: readonly T[]): T[] {
      const result = [...items];

      for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
      }

      return result;
    }

    if (!this.encounterAnimationStartTime) {
      const range = Array.from(
        { length: this.encounterTileNum + 1 },
        (_, i) => i,
      );
      const tiles = shuffle(
        range.flatMap((y) => range.map((x): [number, number] => [x, y])),
      );
      this.encounterTiles = tiles;
      this.encounterAnimationStartTime = timestamp;
    }

    const elapsed = timestamp - this.encounterAnimationStartTime;
    const progress = elapsed / this.encounterAnimationSpeed / 100;

    if (progress > 1) {
      this.field.markEncounterPokemonAsDone();
      return;
    }

    for (let i = 0; i < this.encounterTiles.length * progress; i++) {
      const tile = this.encounterTiles[i];

      const width = this.canvas.width / this.encounterTileNum;
      const height = this.canvas.height / this.encounterTileNum;
      const x = width * tile[0];
      const y = height * tile[1];
      this.ctx.fillStyle = "#0C090A";
      this.ctx.fillRect(x, y, width, height);
    }
  }

  private drawFieldWithoutAnimation(fieldObjects: FieldObject[]) {
    this.animationStartTime = null;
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
  gameStatus: GameStatus;

  constructor(
    canvas: HTMLCanvasElement,
    ctx: CanvasRenderingContext2D,
    field: Field,
    gameStatus: GameStatus,
  ) {
    super(canvas, ctx);
    this.heroRenderer = new HeroRenderer(canvas, ctx, field.hero);
    this.fieldRenderer = new FieldRenderer(canvas, ctx, field);
    this.gameStatus = gameStatus;
  }

  draw(timestamp: number) {
    this.init();

    if (this.gameStatus.getScene() === "expedition") {
      this.fieldRenderer.draw(timestamp);
      this.heroRenderer.draw();
      return;
    }

    // TODO: バトルのレンダー
    this.ctx.fillStyle = "#eee";
    this.ctx.fillRect(0, 0, 200, 200);
  }
}
