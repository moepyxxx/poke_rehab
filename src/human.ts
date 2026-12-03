import { getImage } from "./image";
import type { Direction } from "./types/direction";
abstract class Person {
  aboveImage: HTMLImageElement;
  belowImage: HTMLImageElement;
  leftImage: HTMLImageElement;
  rightImage: HTMLImageElement;
  direction: Direction;

  constructor(
    aboveSrc: string,
    belowSrc: string,
    leftSrc: string,
    rightSrc: string,
    initialDirection: Direction,
  ) {
    this.aboveImage = getImage(aboveSrc);
    this.belowImage = getImage(belowSrc);
    this.leftImage = getImage(leftSrc);
    this.rightImage = getImage(rightSrc);
    this.direction = initialDirection;
  }
}

export class Hero extends Person {
  constructor(
    aboveSrc: string,
    belowSrc: string,
    leftSrc: string,
    rightSrc: string,
    initialDirection: Direction,
  ) {
    super(aboveSrc, belowSrc, leftSrc, rightSrc, initialDirection);
  }
}
