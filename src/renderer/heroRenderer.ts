import {
  HERO_TILE_OFFSET,
  VISIBLE_FIELD_TILE_SIZE_PER_CANVAS,
} from "../constants/field_tile";
import type { Hero } from "../human";
import { Renderer } from "./renderer";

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
