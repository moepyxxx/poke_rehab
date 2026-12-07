import "./style.css";
import { Field } from "./field.ts";
import { Controller } from "./controller.ts";
import { MainRenderer } from "./renderer/mainRenderer.ts";
import { Hero } from "./human.ts";
import { GameStatus } from "./gameStatus.ts";
import { ALL_IMAGE_SRCS, loadImage } from "./image.ts";

document.querySelector<HTMLDivElement>("#app")!.innerHTML = `
<section class="main">
  <canvas id="screen" class="screen" width="300" height="300"></canvas>
</section>

 
`;

const setup = async () => {
  const canvas = document.querySelector<HTMLCanvasElement>("#screen");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  await Promise.all(ALL_IMAGE_SRCS.map(loadImage));

  const controller = new Controller();

  const field = new Field(
    0,
    0,
    new Hero(
      "./src/assets/human/hero/above.svg",
      "./src/assets/human/hero/above_move_1.svg",
      "./src/assets/human/hero/above_move_2.svg",
      "./src/assets/human/hero/below.svg",
      "./src/assets/human/hero/below_move_1.svg",
      "./src/assets/human/hero/below_move_2.svg",
      "./src/assets/human/hero/left.svg",
      "./src/assets/human/hero/left_move_1.svg",
      "./src/assets/human/hero/left_move_2.svg",
      "./src/assets/human/hero/right.svg",
      "./src/assets/human/hero/right_move_1.svg",
      "./src/assets/human/hero/right_move_2.svg",
      "below",
    ),
  );

  const gameStatus = new GameStatus("expedition");
  const renderer = new MainRenderer(canvas, ctx, field, gameStatus);

  const loop = (timestamp: number) => {
    if (controller.controllerEvent) {
      field.checkControllerEvent(controller.controllerEvent, timestamp);
      controller.markEventAsDone();
    }

    if (field.encounterAnimation.isFinished(timestamp)) {
      gameStatus.startBattle();
    }

    field.update(timestamp);
    renderer.draw(timestamp);

    requestAnimationFrame(loop);
  };

  requestAnimationFrame(loop);
};

setup();
