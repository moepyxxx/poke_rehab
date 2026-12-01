import {
  HERO_TILE_OFFSET,
  VISIBLE_FIELD_TILE_SIZE_PER_CANVAS,
} from "./constants/field_tile";
import type { Field, FieldObject } from "./field";
import type { GameStatus } from "./gameStatus";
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

class Animation {
  startedAt: number | null = null;
  duration: number;

  constructor(duration: number) {
    this.duration = duration;
  }

  start(now: number) {
    this.startedAt = now;
  }

  progress(now: number) {
    if (this.startedAt === null) return 0;
    return Math.min((now - this.startedAt) / this.duration, 1);
  }

  isFinished(now: number) {
    return this.progress(now) >= 1;
  }

  reset() {
    this.startedAt = null;
  }
}

export class FieldRenderer extends Renderer {
  animation: Animation = new Animation(500);
  field: Field;
  serifRenderer: SerifRenderer;
  encounterRenderer: EncounterRenderer;

  constructor(
    canvas: HTMLCanvasElement,
    ctx: CanvasRenderingContext2D,
    field: Field,
  ) {
    super(canvas, ctx);
    this.field = field;
    this.serifRenderer = new SerifRenderer(canvas, ctx, field);
    this.encounterRenderer = new EncounterRenderer(canvas, ctx, field);
  }

  draw(timestamp: number) {
    const visibleObjects = this.field.createVisibleObject();

    if (this.field.serif.length > 0) {
      this.drawFieldWithoutAnimation(visibleObjects);
      this.serifRenderer.draw(timestamp);
      return;
    }

    if (this.field.isEncountingPokemon) {
      this.drawFieldWithoutAnimation(visibleObjects);
      this.encounterRenderer.draw(timestamp);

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

    if (!this.animation?.startedAt) {
      this.animation.reset();
      this.animation.startedAt = timestamp;
    }

    if (this.animation.isFinished(timestamp)) {
      this.animation.reset();
      this.field.markChangeAsDone();
      this.drawFieldWithoutAnimation(visibleObjects);
    } else {
      this.drawFieldWithAnimation(
        visibleObjects,
        this.animation.progress(timestamp),
      );
    }
  }

  private drawFieldWithoutAnimation(fieldObjects: FieldObject[]) {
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

class SerifRenderer extends Renderer {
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

    // TODO: これだとセリフアニメーションがループするためなんとかする
    if (!this.animationStartTime) {
      this.animationStartTime = timestamp;
    }

    const elapsed = timestamp - this.animationStartTime;
    const progress = elapsed / this.animationSpeed / 100;

    if (progress > 1) {
      this.animationStartTime = null;
      this.drawSerifParagraph(
        this.field.serif[0],
        serifLineOffset,
        serifInnerOffset,
        serifHeight,
      );
      this.ctx.restore();
      return;
    }

    const serifCount = Math.floor(this.field.serif[0].length * progress);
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
class EncounterRenderer extends Renderer {
  field: Field;
  tileNum: number = VISIBLE_FIELD_TILE_SIZE_PER_CANVAS * 5;
  tiles: [number, number][] = [];
  animationSpeed: number = 15;
  animationStartTime: number | null = null;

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

    if (!this.animationStartTime) {
      const range = Array.from({ length: this.tileNum }, (_, i) => i);
      const tiles = shuffle(
        range.flatMap((y) => range.map((x): [number, number] => [x, y])),
      );
      this.tiles = tiles;
      this.animationStartTime = timestamp;
    }

    const elapsed = timestamp - this.animationStartTime;
    const progress = elapsed / this.animationSpeed / 100;

    if (progress > 1) {
      this.field.markEncounterPokemonAsDone();
      return;
    }

    for (let i = 0; i < this.tiles.length * progress; i++) {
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
      (this.canvas.width / VISIBLE_FIELD_TILE_SIZE_PER_CANVAS) *
        HERO_TILE_OFFSET,
      (this.canvas.height / VISIBLE_FIELD_TILE_SIZE_PER_CANVAS) *
        HERO_TILE_OFFSET,
      this.canvas.width / VISIBLE_FIELD_TILE_SIZE_PER_CANVAS,
      this.canvas.height / VISIBLE_FIELD_TILE_SIZE_PER_CANVAS,
    );
  }
}

export class MainRenderer extends Renderer {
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
