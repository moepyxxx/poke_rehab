import {
  HERO_TILE_OFFSET,
  VISIBLE_FIELD_TILE_SIZE_PER_CANVAS,
} from "../constants/field_tile";
import type { Hero } from "../human";
import { Renderer } from "./renderer";

type HeroMove = "FIRST" | "SECOND";

export class HeroRenderer extends Renderer {
  hero: Hero;

  constructor(
    canvas: HTMLCanvasElement,
    ctx: CanvasRenderingContext2D,
    hero: Hero,
  ) {
    super(canvas, ctx);
    this.hero = hero;
  }

  draw(move?: HeroMove) {
    let img;
    switch (this.hero.direction) {
      case "above":
        switch (move) {
          case "FIRST":
            img = this.hero.aboveMoveFirstImage;
            break;
          case "SECOND":
            img = this.hero.aboveMoveSecondImage;
            break;
          default:
            img = this.hero.aboveImage;
            break;
        }
        break;
      case "below":
        switch (move) {
          case "FIRST":
            img = this.hero.belowMoveFirstImage;
            break;
          case "SECOND":
            img = this.hero.belowMoveSecondImage;
            break;
          default:
            img = this.hero.belowImage;
            break;
        }
        break;
      case "left":
        switch (move) {
          case "FIRST":
            img = this.hero.leftMoveFirstImage;
            break;
          case "SECOND":
            img = this.hero.leftMoveSecondImage;
            break;
          default:
            img = this.hero.leftImage;
            break;
        }
        break;
      case "right":
        switch (move) {
          case "FIRST":
            img = this.hero.rightMoveFirstImage;
            break;
          case "SECOND":
            img = this.hero.rightMoveSecondImage;
            break;
          default:
            img = this.hero.rightImage;
            break;
        }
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
