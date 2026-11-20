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
    this.aboveImage = new Image();
    this.aboveImage.src = aboveSrc;
    this.belowImage = new Image();
    this.belowImage.src = belowSrc;
    this.leftImage = new Image();
    this.leftImage.src = leftSrc;
    this.rightImage = new Image();
    this.rightImage.src = rightSrc;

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
