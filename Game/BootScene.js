import { drawBubble, PALETTE } from "./constants";
class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: "Boot" });
  }

  preload() {
    PALETTE.forEach((col) => {
      const canvas = document.createElement("canvas");
      drawBubble(canvas, col);
      this.textures.addCanvas("bubble_" + col.name, canvas);
    });

    const starC = document.createElement("canvas");
    starC.width = 8;
    starC.height = 8;
    const sc = starC.getContext("2d");
    sc.fillStyle = "#ffffff";
    sc.beginPath();
    sc.arc(4, 4, 4, 0, Math.PI * 2);
    sc.fill();
    this.textures.addCanvas("star", starC);
  }

  create() {
    this.scene.start("Menu");
  }
}
