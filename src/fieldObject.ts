import { getImage } from "./image";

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
    this.image = getImage(src);
    this.canEncounterPokemon = canEncounterPokemon ?? false;
    this.canGetThrough = canGetThrough ?? true;
    this.behavior = behavior ?? null;
  }
}

export class ItemGrass extends FieldObject {
  constructor(x: number, y: number) {
    super(x, y, "./src/assets/item_grass.svg", true);
  }
}
export class ItemSignBoard extends FieldObject {
  constructor(x: number, y: number) {
    super(x, y, "./src/assets/item/sign_board.svg", false, false, [
      "きょうの　ごはんは　カレーにしてみることにしました",
      "あしたの　ごはんは　とんかつだよ",
    ]);
  }
}

export class BaseBlack extends FieldObject {
  constructor(x: number, y: number) {
    super(x, y, "./src/assets/base_black.svg");
  }
}

export class BaseGrass extends FieldObject {
  constructor(x: number, y: number) {
    super(x, y, "./src/assets/base_grass.svg");
  }
}
