import { Animation } from "./animation";
import { getImage } from "./image";

export abstract class FieldObject {
  xPoint: number;
  yPoint: number;
  image: HTMLImageElement;
  canEncounterPokemon: boolean;
  canGetThrough: boolean;
  behavior: string[] | null;
  animation: Animation | null = null;

  constructor(
    xPoint: number,
    yPoint: number,
    src: string,
    context: {
      canEncounterPokemon?: boolean;
      canGetThrough?: boolean;
      behavior?: string[];
      animation?: Animation;
    },
  ) {
    this.xPoint = xPoint;
    this.yPoint = yPoint;
    this.image = getImage(src);
    this.canEncounterPokemon = context.canEncounterPokemon ?? false;
    this.canGetThrough = context.canGetThrough ?? true;
    this.behavior = context.behavior ?? null;
    this.animation = context.animation ?? null;
  }
}

export class ItemGrass extends FieldObject {
  constructor(x: number, y: number) {
    super(x, y, "./src/assets/item_grass.svg", {
      canEncounterPokemon: true,
      animation: new Animation(500),
    });
  }
}
export class ItemSignBoard extends FieldObject {
  constructor(x: number, y: number) {
    super(x, y, "./src/assets/item/sign_board.svg", {
      behavior: [
        "きょうの　ごはんは　カレーにしてみることにしました",
        "あしたの　ごはんは　とんかつだよ",
      ],
    });
  }
}

export class BaseBlack extends FieldObject {
  constructor(x: number, y: number) {
    super(x, y, "./src/assets/base_black.svg", {});
  }
}

export class BaseGrass extends FieldObject {
  constructor(x: number, y: number) {
    super(x, y, "./src/assets/base_grass.svg", {});
  }
}
