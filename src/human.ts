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
  aboveMoveFirstImage: HTMLImageElement;
  aboveMoveSecondImage: HTMLImageElement;
  belowMoveFirstImage: HTMLImageElement;
  belowMoveSecondImage: HTMLImageElement;
  leftMoveFirstImage: HTMLImageElement;
  leftMoveSecondImage: HTMLImageElement;
  rightMoveFirstImage: HTMLImageElement;
  rightMoveSecondImage: HTMLImageElement;
  direction: Direction;

  constructor(
    aboveSrc: string,
    aboveMoveFirstSrc: string,
    aboveMoveSecondSrc: string,
    belowSrc: string,
    belowMoveFirstSrc: string,
    belowMoveSecondSrc: string,
    leftSrc: string,
    leftMoveFirstSrc: string,
    leftMoveSecondSrc: string,
    rightSrc: string,
    rightMoveFirstSrc: string,
    rightMoveSecondSrc: string,
    initialDirection: Direction,
  ) {
    super(aboveSrc, belowSrc, leftSrc, rightSrc, initialDirection);
    this.aboveMoveFirstImage = getImage(aboveMoveFirstSrc);
    this.aboveMoveSecondImage = getImage(aboveMoveSecondSrc);
    this.belowMoveFirstImage = getImage(belowMoveFirstSrc);
    this.belowMoveSecondImage = getImage(belowMoveSecondSrc);
    this.leftMoveFirstImage = getImage(leftMoveFirstSrc);
    this.leftMoveSecondImage = getImage(leftMoveSecondSrc);
    this.rightMoveFirstImage = getImage(rightMoveFirstSrc);
    this.rightMoveSecondImage = getImage(rightMoveSecondSrc);
    this.direction = initialDirection;
  }
}
