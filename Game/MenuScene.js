class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: "Menu" });
  }

  create() {
    const W = this.scale.width,
      H = this.scale.height;

    const bg = this.add.graphics();
    bg.fillGradientStyle(0x0d0a2e, 0x0d0a2e, 0x1a0a4f, 0x0d2b6e, 1);
    bg.fillRect(0, 0, W, H);

    this.makeStars(W, H);
    this.makeFloatingBubbles(W, H);

    const titleSize = Math.max(26, Math.round(W * 0.082));
    const title = this.add
      .text(W / 2, H * 0.09, "🫧 Bubble Pop", {
        fontFamily: "system-ui, sans-serif",
        fontSize: titleSize + "px",
        fontStyle: "900",
        color: "#ffffff",
        stroke: "#5c1aff",
        strokeThickness: Math.round(titleSize * 0.13),
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: title,
      y: H * 0.09 + 8,
      duration: 1800,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });

    const subSize = Math.max(12, Math.round(W * 0.038));
    this.add
      .text(W / 2, H * 0.175, "Choose your mode", {
        fontFamily: "system-ui, sans-serif",
        fontSize: subSize + "px",
        color: "#c4b5fd",
        fontStyle: "700",
      })
      .setOrigin(0.5);

    const cardH = Math.round(H * 0.13);
    const cardW = Math.round(W * 0.84);

    MODES.forEach((m, i) => {
      const cy = H * 0.29 + i * (cardH + H * 0.022);

      const card = this.add
        .rectangle(W / 2, cy, cardW, cardH, 0x1e1040, 1)
        .setStrokeStyle(2, 0x7c3aed)
        .setInteractive({ useHandCursor: true });

      this.add
        .text(W / 2 - cardW / 2 + cardW * 0.1, cy, m.icon, {
          fontSize: Math.max(20, Math.round(W * 0.065)) + "px",
        })
        .setOrigin(0.5);

      this.add
        .text(W / 2 - cardW / 2 + cardW * 0.22, cy - cardH * 0.18, m.label, {
          fontFamily: "system-ui, sans-serif",
          fontSize: Math.max(14, Math.round(W * 0.044)) + "px",
          color: "#ffffff",
          fontStyle: "800",
        })
        .setOrigin(0, 0.5);

      this.add
        .text(W / 2 - cardW / 2 + cardW * 0.22, cy + cardH * 0.2, m.desc, {
          fontFamily: "system-ui, sans-serif",
          fontSize: Math.max(10, Math.round(W * 0.03)) + "px",
          color: "#a78bfa",
        })
        .setOrigin(0, 0.5);

      card.setAlpha(0);
      this.tweens.add({
        targets: card,
        alpha: 1,
        duration: 380,
        delay: i * 120,
        ease: "Power2",
      });

      card.on("pointerover", () => {
        this.tweens.add({
          targets: card,
          scaleX: 1.03,
          scaleY: 1.03,
          duration: 100,
        });
        card.setFillStyle(0x2d1b69);
      });
      card.on("pointerout", () => {
        this.tweens.add({ targets: card, scaleX: 1, scaleY: 1, duration: 100 });
        card.setFillStyle(0x1e1040);
      });
      card.on("pointerdown", () => {
        sfx.select();
        getAC().resume();
        this.cameras.main.flash(200, 80, 40, 180);
        setTimeout(() => this.scene.start("Game", { mode: m }), 220);
      });
    });

    const stats = loadStats();
    const footerSize = Math.max(10, Math.round(W * 0.028));
    if (stats.bestScore) {
      this.add
        .text(
          W / 2,
          H * 0.88,
          `Best: ${stats.bestScore} pts  |  Streak: ${stats.bestStreak || 0}  |  Level: ${stats.bestLevel || 1}`,
          {
            fontFamily: "system-ui",
            fontSize: footerSize + "px",
            color: "rgba(255,255,255,0.28)",
          },
        )
        .setOrigin(0.5);
    }
    this.add
      .text(W / 2, H * 0.94, "Pop the bubble matching the color shown!", {
        fontFamily: "system-ui",
        fontSize: footerSize + "px",
        color: "rgba(255,255,255,0.18)",
      })
      .setOrigin(0.5);
  }

  makeStars(W, H) {
    for (let i = 0; i < 55; i++) {
      const x = Math.random() * W,
        y = Math.random() * H;
      const s = 0.12 + Math.random() * 0.5;
      const star = this.add
        .image(x, y, "star")
        .setAlpha(0.12 + Math.random() * 0.45)
        .setScale(s);
      this.tweens.add({
        targets: star,
        alpha: star.alpha * 0.15,
        duration: 1200 + Math.random() * 2500,
        yoyo: true,
        repeat: -1,
        delay: Math.random() * 2000,
      });
    }
  }

  makeFloatingBubbles(W, H) {
    PALETTE.forEach((col, i) => {
      const x = (W / PALETTE.length) * i + W / PALETTE.length / 2;
      const y = H * 0.94 + Math.random() * 20;
      const sz = 0.18 + Math.random() * 0.16;
      const bubble = this.add
        .image(x, y, "bubble_" + col.name)
        .setScale(sz)
        .setAlpha(0.3);
      this.tweens.add({
        targets: bubble,
        y: -60,
        duration: 5500 + Math.random() * 4000,
        repeat: -1,
        delay: Math.random() * 5000,
        ease: "Linear",
      });
    });
  }
}
