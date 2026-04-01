import Phaser from "phaser";
import BootScene from "./BootScene";
import MenuScene from "./MenuScene";
import GameScene from "./GameScene";
import ResultsScene from "./ResultsScene";

export const gameConfig = {
  type: Phaser.AUTO,
  backgroundColor: "#0d0a2e",
  scene: [BootScene, MenuScene, GameScene, ResultsScene],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
};
