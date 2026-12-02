import { Animation } from "./animation";
import {
  ALL_FIELD_TILE_SIZE_PER_CANVAS,
  HERO_TILE_OFFSET,
  MAX_CAMERA_X_POINT,
  MAX_CAMERA_Y_POINT,
  NOT_VISIBLE_MARGIN_TILES,
  VISIBLE_FIELD_TILE_SIZE_PER_CANVAS,
} from "./constants/field_tile";
import type { ControllerEvent } from "./controller";
import type { Hero } from "./human";
import type { Direction } from "./types/direction";

export class Field {
  objects: FieldObject[];
  xPoint: number;
  yPoint: number;
  change: Direction | null;
  isEncountingPokemon: boolean = false;
  isEncounterPokemon: boolean = false;
  encounterAnimation: Animation = new Animation(1500);
  hero: Hero;
  moveAnimation: Animation = new Animation(500);
  serif: string[] = [];
  serifAnimation: Animation = new Animation(1500);

  constructor(startXPoint: number, startYPoint: number, hero: Hero) {
    this.objects = this.createObjects();
    this.xPoint = startXPoint;
    this.yPoint = startYPoint;
    this.change = null;
    this.hero = hero;
  }

  update(timestamp: number) {
    if (this.moveAnimation.isFinished(timestamp)) {
      this.moveAnimation.reset();
      this.markChangeAsDone(timestamp);
    }
  }

  checkControllerEvent(event: ControllerEvent, timestamp: number) {
    if (this.change !== null || this.isEncountingPokemon) return;

    switch (event.command) {
      case "above":
        if (this.serif.length > 0) return;
        if (this.hero.direction !== "above") {
          this.hero.direction = "above";
          return;
        }
        if (this.yPoint === 0 || !this.checkCanGetThrough("above")) return;
        this.change = "above";
        this.yPoint -= 1;
        this.moveAnimation.start(timestamp);
        return;
      case "below":
        if (this.serif.length > 0) return;
        if (this.hero.direction !== "below") {
          this.hero.direction = "below";
          return;
        }
        if (
          this.yPoint === MAX_CAMERA_Y_POINT ||
          !this.checkCanGetThrough("below")
        )
          return;
        this.change = "below";
        this.yPoint += 1;
        this.moveAnimation.start(timestamp);
        return;
      case "left":
        if (this.serif.length > 0) return;
        if (this.hero.direction !== "left") {
          this.hero.direction = "left";
          return;
        }
        if (this.xPoint === 0 || !this.checkCanGetThrough("left")) return;
        this.change = "left";
        this.xPoint -= 1;
        this.moveAnimation.start(timestamp);
        return;
      case "right":
        if (this.serif.length > 0) return;
        if (this.hero.direction !== "right") {
          this.hero.direction = "right";
          return;
        }
        if (
          this.xPoint === MAX_CAMERA_X_POINT ||
          !this.checkCanGetThrough("right")
        )
          return;
        this.change = "right";
        this.xPoint += 1;
        this.moveAnimation.start(timestamp);
        return;
      case "explore":
        if (this.serif.length > 0) {
          this.serif = this.serif.slice(1);
          this.serifAnimation.start(timestamp);
          return;
        }
        const next = this.nextPoint(this.hero.direction);
        this.createVisibleObject()
          .filter((obj) => obj.xPoint === next[0] && obj.yPoint === next[1])
          .map((obj) => obj.behavior)
          .forEach((behaviors) => {
            if (behaviors === null) return;
            this.serif.push(...behaviors);
            this.serifAnimation.start(timestamp);
          });
        return;
    }
  }

  private markChangeAsDone(timestamp: number) {
    if (this.change === null) return;
    this.change = null;
    this.checkFieldEvent(timestamp);
  }

  markEncounterPokemonAsDone() {
    this.isEncountingPokemon = false;
    this.isEncounterPokemon = true;
  }

  createVisibleObject() {
    const visibleObjects = [];

    for (
      let xi = this.xPoint;
      xi < this.xPoint + VISIBLE_FIELD_TILE_SIZE_PER_CANVAS;
      xi++
    ) {
      for (
        let yi = this.yPoint;
        yi < this.yPoint + VISIBLE_FIELD_TILE_SIZE_PER_CANVAS;
        yi++
      ) {
        visibleObjects.push(
          ...this.objects.filter(
            (obj) => obj.xPoint === xi && obj.yPoint === yi,
          ),
        );
      }
    }

    return visibleObjects;
  }

  private nextPoint(direction: Direction): [number, number] {
    switch (direction) {
      case "above":
        return [
          this.xPoint + HERO_TILE_OFFSET,
          this.yPoint + HERO_TILE_OFFSET - 1,
        ];
      case "below":
        return [
          this.xPoint + HERO_TILE_OFFSET,
          this.yPoint + HERO_TILE_OFFSET + 1,
        ];
      case "left":
        return [
          this.xPoint + HERO_TILE_OFFSET - 1,
          this.yPoint + HERO_TILE_OFFSET,
        ];
      case "right":
        return [
          this.xPoint + HERO_TILE_OFFSET + 1,
          this.yPoint + HERO_TILE_OFFSET,
        ];
    }
  }

  private checkCanGetThrough(direction: Direction) {
    const next = this.nextPoint(direction);
    return this.createVisibleObject()
      .filter((obj) => obj.xPoint === next[0] && obj.yPoint === next[1])
      .every((obj) => obj.canGetThrough);
  }

  private checkFieldEvent(timestamp: number) {
    if (this.isEncounterPokemon) return;

    const canEncounterPokemon = this.objects
      .filter(
        (obj) =>
          obj.xPoint === this.xPoint + HERO_TILE_OFFSET &&
          obj.yPoint === this.yPoint + HERO_TILE_OFFSET,
      )
      .some((obj) => obj.canEncounterPokemon);

    if (canEncounterPokemon) {
      this.isEncountingPokemon = this.checkIsEncountingPokemon();
      this.encounterAnimation.start(timestamp);
    }
  }

  private checkIsEncountingPokemon() {
    return Math.random() < 0.3;
    // return false;
  }

  private createObjects() {
    const objects: FieldObject[] = [];
    for (let xi = 0; xi < ALL_FIELD_TILE_SIZE_PER_CANVAS; xi++) {
      for (let yi = 0; yi < ALL_FIELD_TILE_SIZE_PER_CANVAS; yi++) {
        if (
          xi < NOT_VISIBLE_MARGIN_TILES ||
          xi >= ALL_FIELD_TILE_SIZE_PER_CANVAS - NOT_VISIBLE_MARGIN_TILES ||
          yi < NOT_VISIBLE_MARGIN_TILES ||
          yi >= ALL_FIELD_TILE_SIZE_PER_CANVAS - NOT_VISIBLE_MARGIN_TILES
        ) {
          objects.push(new BaseBlack(xi, yi));
          continue;
        }

        // caution: 以下はサンプルのため適当
        if (
          xi === Math.floor(ALL_FIELD_TILE_SIZE_PER_CANVAS / 2) &&
          yi == Math.floor(ALL_FIELD_TILE_SIZE_PER_CANVAS / 2)
        ) {
          objects.push(new BaseGrass(xi, yi));
          objects.push(new ItemSignBoard(xi, yi));
          continue;
        }
        objects.push(new BaseGrass(xi, yi));
        objects.push(new ItemGrass(xi, yi));
      }
    }
    return objects;
  }
}

export abstract class FieldObject {
  xPoint: number;
  yPoint: number;
  image: HTMLImageElement;
  canEncounterPokemon: boolean;
  canGetThrough: boolean;
  behavior: string[] | null;

  constructor(
    xPoint: number,
    yPoint: number,
    src: string,
    canEncounterPokemon?: boolean,
    canGetThrough?: boolean,
    behavior?: string[],
  ) {
    this.xPoint = xPoint;
    this.yPoint = yPoint;
    this.image = new Image();
    this.image.src = src;
    this.canEncounterPokemon = canEncounterPokemon ?? false;
    this.canGetThrough = canGetThrough ?? true;
    this.behavior = behavior ?? null;
  }
}

class ItemGrass extends FieldObject {
  constructor(x: number, y: number) {
    super(x, y, "./src/assets/item_grass.svg", true);
  }
}
class ItemSignBoard extends FieldObject {
  constructor(x: number, y: number) {
    super(x, y, "./src/assets/item/sign_board.svg", false, false, [
      "きょうの　ごはんは　カレーにしてみることにしました",
      "あしたの　ごはんは　とんかつだよ",
    ]);
  }
}

class BaseBlack extends FieldObject {
  constructor(x: number, y: number) {
    super(x, y, "./src/assets/base_black.svg");
  }
}

class BaseGrass extends FieldObject {
  constructor(x: number, y: number) {
    super(x, y, "./src/assets/base_grass.svg");
  }
}
