import {
  ALL_FIELD_TILE_SIZE_PER_CANVAS,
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
  hero: Hero;
  serif: string[] = [];

  constructor(startXPoint: number, startYPoint: number, hero: Hero) {
    this.objects = this.createObjects();
    this.xPoint = startXPoint;
    this.yPoint = startYPoint;
    this.change = null;
    this.hero = hero;
  }

  checkControllerEvent(event: ControllerEvent) {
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
        return;
      case "below":
        if (this.serif.length > 0) return;
        if (this.hero.direction !== "below") {
          this.hero.direction = "below";
          return;
        }
        if (
          this.yPoint === VISIBLE_FIELD_TILE_SIZE_PER_CANVAS - 1 ||
          !this.checkCanGetThrough("below")
        )
          return;
        this.change = "below";
        this.yPoint += 1;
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
        return;
      case "right":
        if (this.serif.length > 0) return;
        if (this.hero.direction !== "right") {
          this.hero.direction = "right";
          return;
        }
        if (
          this.xPoint === VISIBLE_FIELD_TILE_SIZE_PER_CANVAS - 1 ||
          !this.checkCanGetThrough("right")
        )
          return;
        this.change = "right";
        this.xPoint += 1;
        return;
      case "explore":
        if (this.serif.length > 0) {
          this.serif = this.serif.slice(1);
          return;
        }
        const next = this.nextPoint(this.hero.direction);
        this.createVisibleObject()
          .filter((obj) => obj.xPoint === next[0] && obj.yPoint === next[1])
          .map((obj) => obj.behavior)
          .forEach((behaviors) => {
            if (behaviors === null) return;
            this.serif.push(...behaviors);
          });
        return;
    }
  }

  markChangeAsDone() {
    if (this.change === null) return;
    this.change = null;
    this.checkFieldEvent();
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
    const offset = Math.floor(VISIBLE_FIELD_TILE_SIZE_PER_CANVAS / 2);
    switch (direction) {
      case "above":
        return [this.xPoint + offset, this.yPoint + offset - 1];
      case "below":
        return [this.xPoint + offset, this.yPoint + offset + 1];
      case "left":
        return [this.xPoint + offset - 1, this.yPoint + offset];
      case "right":
        return [this.xPoint + offset + 1, this.yPoint + offset];
    }
  }

  private checkCanGetThrough(direction: Direction) {
    const next = this.nextPoint(direction);
    return this.createVisibleObject()
      .filter((obj) => obj.xPoint === next[0] && obj.yPoint === next[1])
      .every((obj) => obj.canGetThrough);
  }

  private checkFieldEvent() {
    if (this.isEncounterPokemon) return;

    const offset = Math.floor(VISIBLE_FIELD_TILE_SIZE_PER_CANVAS / 2);
    const canEncounterPokemon = this.objects
      .filter(
        (obj) =>
          obj.xPoint === this.xPoint + offset &&
          obj.yPoint === this.yPoint + offset,
      )
      .some((obj) => obj.canEncounterPokemon);

    if (canEncounterPokemon) {
      this.isEncountingPokemon = this.checkIsEncountingPokemon();
    }
  }

  private checkIsEncountingPokemon() {
    // return Math.random() < 0.3;
    return false;
  }

  private createObjects() {
    const objects: FieldObject[] = [];
    for (let xi = 0; xi < ALL_FIELD_TILE_SIZE_PER_CANVAS; xi++) {
      for (let yi = 0; yi < ALL_FIELD_TILE_SIZE_PER_CANVAS; yi++) {
        // caution: ALL_FIELD_TILE_SIZE_PER_CANVAS　と VISIBLE_FIELD_TILE_SIZE_PER_CANVAS が変わったら書き換える必要あり
        if (
          xi === 0 ||
          yi === 0 ||
          xi === 1 ||
          yi === 1 ||
          xi === ALL_FIELD_TILE_SIZE_PER_CANVAS - 1 ||
          yi === ALL_FIELD_TILE_SIZE_PER_CANVAS - 1 ||
          xi === ALL_FIELD_TILE_SIZE_PER_CANVAS - 2 ||
          yi === ALL_FIELD_TILE_SIZE_PER_CANVAS - 2
        ) {
          objects.push(new BaseBlack(xi, yi));
          continue;
        }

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
