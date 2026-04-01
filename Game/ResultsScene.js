class ResultsScene extends Phaser.Scene {
  constructor() {
    super({ key: "Results" });
  }
  init(data) {
    this.result = data;
  }

  create() {
    const W = this.scale.width,
      H = this.scale.height;
    const r = this.result;

    const bg = this.add.graphics();
    bg.fillGradientStyle(0x0d0a2e, 0x0d0a2e, 0x1a0a4f, 0x0d2b6e, 1);
    bg.fillRect(0, 0, W, H);

    this.makeStars(W, H);
    this.makeConfetti(W, H);

    const titleSize = Math.max(20, Math.round(W * 0.072));
    const title = this.add
      .text(W / 2, H * 0.09, r.praise + " 🎉", {
        fontFamily: "system-ui",
        fontSize: titleSize + "px",
        color: "#ffffff",
        fontStyle: "900",
        wordWrap: { width: W * 0.88 },
        align: "center",
      })
      .setOrigin(0.5)
      .setAlpha(0);
    this.tweens.add({
      targets: title,
      alpha: 1,
      duration: 500,
      ease: "Power2",
    });

    const starStr = ["⭐", "⭐⭐", "⭐⭐⭐"][r.stars - 1];
    const starText = this.add
      .text(W / 2, H * 0.2, starStr, {
        fontFamily: "system-ui",
        fontSize: Math.round(W * 0.095) + "px",
      })
      .setOrigin(0.5)
      .setScale(0.1)
      .setAlpha(0);
    this.tweens.add({
      targets: starText,
      alpha: 1,
      scaleX: 1,
      scaleY: 1,
      duration: 520,
      delay: 250,
      ease: "Back.easeOut",
    });

    const stats = [
      { label: "Score", val: String(r.score), color: "#ffe94e" },
      { label: "Accuracy", val: r.acc + "%", color: "#4ade80" },
      { label: "Best streak", val: String(r.bestStreak), color: "#ff9f43" },
      { label: "Level", val: String(r.level), color: "#c4b5fd" },
    ];
    const cW = Math.round(W * 0.41),
      cH = Math.round(H * 0.1),
      gap = Math.round(W * 0.035);
    stats.forEach((s, i) => {
      const col = i % 2,
        row = Math.floor(i / 2);
      const cx = W / 2 + (col === 0 ? -(cW / 2 + gap / 2) : cW / 2 + gap / 2);
      const cy = H * 0.37 + row * (cH + gap * 0.55);
      const card = this.add
        .rectangle(cx, cy, cW, cH, 0x1e1040, 1)
        .setStrokeStyle(1.5, 0x4c1d95)
        .setAlpha(0);
      const val = this.add
        .text(cx, cy - cH * 0.12, s.val, {
          fontFamily: "system-ui",
          fontSize: Math.max(18, Math.round(W * 0.052)) + "px",
          color: s.color,
          fontStyle: "900",
        })
        .setOrigin(0.5)
        .setAlpha(0);
      const lbl = this.add
        .text(cx, cy + cH * 0.24, s.label, {
          fontFamily: "system-ui",
          fontSize: Math.max(10, Math.round(W * 0.028)) + "px",
          color: "rgba(255,255,255,0.38)",
        })
        .setOrigin(0.5)
        .setAlpha(0);
      this.tweens.add({
        targets: [card, val, lbl],
        alpha: 1,
        duration: 340,
        delay: 350 + i * 90,
      });
    });

    this.add
      .text(W / 2, H * 0.62, r.mode.icon + " " + r.mode.label + " Mode", {
        fontFamily: "system-ui",
        fontSize: Math.round(W * 0.032) + "px",
        color: "#a78bfa",
      })
      .setOrigin(0.5)
      .setAlpha(0.7);

    this.makeBtn(
      W / 2,
      H * 0.73,
      "Play Again!",
      0x7c3aed,
      Math.round(W * 0.62),
      () => {
        sfx.select();
        this.cameras.main.flash(180, 80, 40, 180);
        setTimeout(() => this.scene.start("Game", { mode: r.mode }), 220);
      },
    );

    this.makeBtn(
      W / 2,
      H * 0.84,
      "↩  Change Mode",
      0x1e1040,
      Math.round(W * 0.52),
      () => {
        sfx.select();
        setTimeout(() => this.scene.start("Menu"), 200);
      },
    );
  }

  makeBtn(x, y, label, bgColor, w, cb) {
    const h = 50;
    const bg = this.add
      .rectangle(x, y, w, h, bgColor, 1)
      .setStrokeStyle(2, 0xa78bfa)
      .setInteractive({ useHandCursor: true });
    this.add
      .text(x, y, label, {
        fontFamily: "system-ui",
        fontSize: "16px",
        color: "#ffffff",
        fontStyle: "800",
      })
      .setOrigin(0.5);
    bg.on("pointerover", () =>
      this.tweens.add({
        targets: bg,
        scaleX: 1.04,
        scaleY: 1.04,
        duration: 100,
      }),
    );
    bg.on("pointerout", () =>
      this.tweens.add({ targets: bg, scaleX: 1, scaleY: 1, duration: 100 }),
    );
    bg.on("pointerdown", () => {
      this.tweens.add({
        targets: bg,
        scaleX: 0.96,
        scaleY: 0.96,
        duration: 80,
        yoyo: true,
      });
      cb();
    });
  }

  makeStars(W, H) {
    for (let i = 0; i < 40; i++) {
      const x = Math.random() * W,
        y = Math.random() * H;
      this.add
        .image(x, y, "star")
        .setAlpha(0.1 + Math.random() * 0.3)
        .setScale(0.1 + Math.random() * 0.4);
    }
  }

  makeConfetti(W, H) {
    const colors = [0xff6b6b, 0x4ec9ff, 0x6bff8e, 0xffe94e, 0xd98aff, 0xff9f43];
    for (let i = 0; i < 30; i++) {
      const x = Math.random() * W;
      const col = colors[Math.floor(Math.random() * colors.length)];
      const g = this.add.rectangle(x, -20, 7, 7, col).setAlpha(0.9);
      this.tweens.add({
        targets: g,
        y: H + 30,
        x: x + (Math.random() - 0.5) * 130,
        rotation: Math.random() * Math.PI * 5,
        duration: 1600 + Math.random() * 1200,
        delay: Math.random() * 700,
        ease: "Sine.easeIn",
      });
    }
  }
}
