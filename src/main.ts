import "./style.css";
import { Field } from "./field.ts";
import { Controller } from "./controller.ts";
import { MainRenderer } from "./renderer.ts";
import { Hero } from "./human.ts";
import { GameStatus } from "./gameStatus.ts";

document.querySelector<HTMLDivElement>("#app")!.innerHTML = `
<section class="main">
  <canvas id="screen" class="screen" width="300" height="300"></canvas>
</section>

 
`;

const INTERVAL = 50;

const setup = () => {
  const canvas = document.querySelector<HTMLCanvasElement>("#screen");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const controller = new Controller();

  const field = new Field(
    0,
    0,
    new Hero(
      "./src/assets/human/hero/above.svg",
      "./src/assets/human/hero/below.svg",
      "./src/assets/human/hero/left.svg",
      "./src/assets/human/hero/right.svg",
      "below",
    ),
  );

  const gameStatus = new GameStatus("expedition");
  const renderer = new MainRenderer(canvas, ctx, field, gameStatus);

  let startTime: number | null = null;
  const loop = (timestamp: number) => {
    if (!startTime) startTime = timestamp;
    const elapsed = timestamp - startTime;

    if (elapsed >= INTERVAL) {
      if (controller.controllerEvent) {
        field.checkControllerEvent(controller.controllerEvent);
        controller.markEventAsDone();
      }

      if (field.isEncounterPokemon) {
        gameStatus.startBattle();
      }

      renderer.draw(timestamp);

      // TODO: バトル終了
      // if (field.isEncounterPokemon) {
      //   renderer.fieldRenderer.encounterAnimationStartTime = null;
      //   renderer.fieldRenderer.encounterTiles = [];
      //   field.isEncountingPokemon = false;
      //   field.isEncounterPokemon = false;
      // }

      startTime = timestamp;
    }
    requestAnimationFrame(loop);
  };
  // 画像ロードを待つため
  setTimeout(() => requestAnimationFrame(loop), 1000);
};

setup();
