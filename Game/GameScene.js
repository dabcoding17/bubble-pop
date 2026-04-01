class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: "Game" });
  }

  init(data) {
    this.mode = data.mode || MODES[0];
    this.score = 0;
    this.combo = 0;
    this.bestCombo = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.hits = 0;
    this.clicks = 0;
    this.level = 1;
    this.xp = 0;
    this.timeLeft = this.mode.dur;
    this.spawnTimer = 0;
    this.targetTimer = 0;
    this.bubbles = [];
    this.target = null;
    this.isPaused = true;
    this.speedMult = 1;
    this.spawnRate = 0.65;
    this.activeColors = PALETTE.slice(0, this.mode.colors);
    this.roundPops = 0;
    this.gameOver = false;
  }

  create() {
    const W = this.scale.width,
      H = this.scale.height;
    this.W = W;
    this.H = H;

    const bg = this.add.graphics();
    bg.fillGradientStyle(0x0d0a2e, 0x0d0a2e, 0x1a0a4f, 0x0d2b6e, 1);
    bg.fillRect(0, 0, W, H);

    this.makeStars();
    this.setupHUD();
    this.pickTarget();
    this.startCountdown();
  }

  makeStars() {
    for (let i = 0; i < 40; i++) {
      const x = Math.random() * this.W,
        y = Math.random() * this.H;
      const s = 0.1 + Math.random() * 0.38;
      const star = this.add
        .image(x, y, "star")
        .setAlpha(0.08 + Math.random() * 0.3)
        .setScale(s);
      this.tweens.add({
        targets: star,
        alpha: star.alpha * 0.1,
        duration: 1400 + Math.random() * 3000,
        yoyo: true,
        repeat: -1,
        delay: Math.random() * 2000,
      });
    }
  }

  setupHUD() {
    const W = this.W,
      H = this.H;
    const hudH = Math.round(H * 0.1);
    const fs = Math.max(11, Math.round(W * 0.036));

    this.add.graphics().fillStyle(0x000000, 0.5).fillRect(0, 0, W, hudH);

    this.targetDot = this.add.circle(
      W * 0.08,
      hudH / 2,
      Math.round(W * 0.036),
      0xffffff,
    );
    this.targetLabel = this.add
      .text(W * 0.15, hudH / 2, "Pop...", {
        fontFamily: "system-ui",
        fontSize: fs + "px",
        color: "#ffffff",
        fontStyle: "800",
      })
      .setOrigin(0, 0.5);

    this.scoreText = this.add
      .text(W / 2, hudH / 2, "0", {
        fontFamily: "system-ui",
        fontSize: Math.round(fs * 1.35) + "px",
        color: "#ffffff",
        fontStyle: "900",
      })
      .setOrigin(0.5);

    const tbX = W * 0.62,
      tbW = W * 0.28,
      tbH = 9;
    this.add
      .graphics()
      .fillStyle(0x222244, 1)
      .fillRoundedRect(tbX, hudH / 2 - tbH / 2, tbW, tbH, 4);
    this.timerBarGfx = this.add.graphics();
    this.timerBarMeta = { x: tbX, y: hudH / 2 - tbH / 2, w: tbW, h: tbH };

    this.timerNumText = this.add
      .text(W * 0.97, hudH / 2, String(this.mode.dur), {
        fontFamily: "system-ui",
        fontSize: fs + "px",
        color: "#ffffff",
        fontStyle: "700",
      })
      .setOrigin(1, 0.5);

    this.streakStars = [];
    for (let i = 0; i < 5; i++) {
      const t = this.add
        .text(W * 0.09 + i * W * 0.075, hudH + H * 0.038, "★", {
          fontFamily: "system-ui",
          fontSize: Math.round(W * 0.044) + "px",
          color: "#222244",
        })
        .setOrigin(0.5);
      this.streakStars.push(t);
    }

    this.levelText = this.add
      .text(W * 0.88, hudH + H * 0.038, "Lv.1", {
        fontFamily: "system-ui",
        fontSize: Math.round(W * 0.034) + "px",
        color: "#c4b5fd",
        fontStyle: "700",
      })
      .setOrigin(0.5);

    const xpY = hudH + H * 0.072;
    this.add
      .graphics()
      .fillStyle(0x1e1040, 1)
      .fillRect(W * 0.04, xpY - 2.5, W * 0.92, 5);
    this.xpBarGfx = this.add.graphics();
    this.xpBarMeta = { x: W * 0.04, y: xpY - 2.5, maxW: W * 0.92, h: 5 };

    this.focusBadge = this.add
      .text(W / 2, H * 0.87, "", {
        fontFamily: "system-ui",
        fontSize: Math.round(W * 0.042) + "px",
        color: "#ffd700",
        fontStyle: "900",
      })
      .setOrigin(0.5)
      .setAlpha(0);
  }

  startCountdown() {
    const W = this.W,
      H = this.H;
    const cdText = this.add
      .text(W / 2, H / 2, "3", {
        fontFamily: "system-ui",
        fontSize: Math.round(W * 0.2) + "px",
        color: "#ffffff",
        fontStyle: "900",
        stroke: "#5c1aff",
        strokeThickness: Math.round(W * 0.018),
      })
      .setOrigin(0.5)
      .setAlpha(0);

    let count = 3;
    const tick = () => {
      cdText
        .setText(count > 0 ? String(count) : "GO!")
        .setAlpha(1)
        .setScale(1);
      if (count > 0) sfx.countdown();
      else sfx.countdownGo();
      this.tweens.add({
        targets: cdText,
        scaleX: 1.5,
        scaleY: 1.5,
        alpha: 0,
        duration: 800,
        ease: "Power2",
      });
      if (count > 0) {
        count--;
        setTimeout(tick, 900);
      } else {
        setTimeout(() => {
          cdText.destroy();
          this.isPaused = false;
          sfx.start();
        }, 850);
      }
    };
    setTimeout(tick, 300);
  }

  pickTarget() {
    const col =
      this.activeColors[Math.floor(Math.random() * this.activeColors.length)];
    this.target = col;
    this.targetDot.setFillStyle(col.hex);
    this.targetLabel.setText("Pop " + col.name + "!").setColor(col.css);
    this.tweens.add({
      targets: this.targetDot,
      scaleX: 1.5,
      scaleY: 1.5,
      duration: 180,
      yoyo: true,
    });
  }

  spawnBubble() {
    const W = this.W,
      H = this.H;
    const col =
      this.activeColors[Math.floor(Math.random() * this.activeColors.length)];
    const minSz = Math.max(0.35, 0.52 - this.level * 0.016);
    const sz = minSz + Math.random() * 0.17;
    const bR = 64 * sz;
    const x = bR + Math.random() * (W - bR * 2);
    const speed = (80 + Math.random() * 50) * this.speedMult;

    const img = this.add
      .image(x, H + bR * 2, "bubble_" + col.name)
      .setScale(0.01)
      .setInteractive({ useHandCursor: true });

    img._col = col;
    img._alive = true;
    img._vy = -speed;
    img._sz = sz;

    this.tweens.add({
      targets: img,
      scaleX: sz,
      scaleY: sz,
      duration: 260,
      ease: "Back.easeOut",
    });

    img.on("pointerdown", () => this.handlePop(img));
    img.on("pointerover", () => {
      if (img._alive)
        this.tweens.add({
          targets: img,
          scaleX: sz * 1.1,
          scaleY: sz * 1.1,
          duration: 80,
        });
    });
    img.on("pointerout", () => {
      if (img._alive)
        this.tweens.add({ targets: img, scaleX: sz, scaleY: sz, duration: 80 });
    });

    this.bubbles.push(img);
  }

  handlePop(img) {
    if (!img._alive || this.isPaused || this.gameOver) return;
    img._alive = false;
    this.clicks++;

    const correct = img._col.hex === this.target.hex;
    const px = img.x,
      py = img.y;

    this.tweens.add({
      targets: img,
      scaleX: 0,
      scaleY: 0,
      alpha: 0,
      duration: 160,
      ease: "Power2",
      onComplete: () => {
        img.destroy();
        this.bubbles = this.bubbles.filter((b) => b !== img);
      },
    });

    for (let i = 0; i < (correct ? 18 : 6); i++) {
      const angle = (Math.PI * 2 * i) / (correct ? 18 : 6);
      const speed = 60 + Math.random() * 120;
      const dot = this.add.circle(
        px,
        py,
        3 + Math.random() * 3,
        correct ? img._col.hex : 0xff4444,
      );
      this.tweens.add({
        targets: dot,
        x: px + Math.cos(angle) * speed,
        y: py + Math.sin(angle) * speed - 30,
        alpha: 0,
        scaleX: 0,
        scaleY: 0,
        duration: 500 + Math.random() * 200,
        ease: "Power2",
        onComplete: () => dot.destroy(),
      });
    }

    if (correct) {
      this.hits++;
      this.streak++;
      this.combo++;
      if (this.streak > this.bestStreak) this.bestStreak = this.streak;
      if (this.combo > this.bestCombo) this.bestCombo = this.combo;
      const mult = Math.min(this.combo, 6);
      this.score += mult;
      this.xp += mult;
      sfx.pop(true, this.combo);
      this.showFloat(
        px,
        py,
        mult > 1 ? "+" + mult : "+1",
        "#4ade80",
        mult > 1 ? 28 : 22,
      );
      this.tweens.add({
        targets: this.scoreText,
        scaleX: 1.4,
        scaleY: 1.4,
        duration: 110,
        yoyo: true,
      });
      this.updateStreakStars();
      if (this.streak > 0 && this.streak % 5 === 0) {
        sfx.streak(this.streak / 5);
        this.showFocusBadge();
      }
      this.checkLevelUp();
      if (this.mode.id === "speed") {
        this.roundPops++;
        if (this.roundPops >= 8) this.doSpeedRoundClear();
      }
    } else {
      this.streak = 0;
      this.combo = 0;
      sfx.pop(false, 0);
      this.showFloat(px, py, "✕", "#ff6b6b", 26);
      this.cameras.main.shake(160, 0.007);
      this.updateStreakStars();
    }
    this.updateHUD();
  }

  doSpeedRoundClear() {
    this.roundPops = 0;
    this.timeLeft = this.mode.dur;
    this.bubbles.forEach((b) => {
      b._alive = false;
      b.destroy();
    });
    this.bubbles = [];
    this.pickTarget();
    sfx.levelUp();
    this.showFloat(this.W / 2, this.H * 0.45, "ROUND CLEAR! ⚡", "#ffe94e", 30);
    this.cameras.main.flash(250, 80, 60, 200);
  }

  showFloat(x, y, text, color, size) {
    const t = this.add
      .text(x, y, text, {
        fontFamily: "system-ui",
        fontSize: (size || 22) + "px",
        color,
        fontStyle: "900",
      })
      .setOrigin(0.5);
    this.tweens.add({
      targets: t,
      y: y - 90,
      alpha: 0,
      duration: 850,
      ease: "Power2",
      onComplete: () => t.destroy(),
    });
  }

  showFocusBadge() {
    this.focusBadge
      .setText("🔥 " + this.streak + "× Focus Streak!")
      .setAlpha(1);
    this.tweens.add({
      targets: this.focusBadge,
      alpha: 0,
      duration: 2000,
      delay: 900,
      ease: "Power2",
    });
  }

  updateStreakStars() {
    this.streakStars.forEach((s, i) => {
      const lit = i < Math.min(this.streak, 5);
      s.setColor(lit ? "#ffd700" : "#222244");
      if (lit)
        this.tweens.add({
          targets: s,
          scaleX: 1.3,
          scaleY: 1.3,
          duration: 100,
          yoyo: true,
        });
    });
  }

  checkLevelUp() {
    const needed = this.level * 18;
    if (this.xp >= needed) {
      this.xp -= needed;
      this.level++;
      this.speedMult = Math.min(1 + (this.level - 1) * 0.08, 1.8);
      this.spawnRate = Math.max(0.35, 0.65 - (this.level - 1) * 0.04);
      sfx.levelUp();
      this.showFloat(
        this.W / 2,
        this.H * 0.42,
        "LEVEL " + this.level + "! 🚀",
        "#c4b5fd",
        32,
      );
      this.cameras.main.flash(280, 100, 60, 200);
    }
  }

  updateHUD() {
    this.scoreText.setText(String(this.score));
    this.levelText.setText("Lv." + this.level);

    const needed = this.level * 18;
    const xpPct = Math.min(this.xp / needed, 1);
    const xm = this.xpBarMeta;
    this.xpBarGfx
      .clear()
      .fillStyle(0xa78bfa, 1)
      .fillRect(xm.x, xm.y, xm.maxW * xpPct, xm.h);

    const tPct = Math.max(0, this.timeLeft / this.mode.dur);
    const tm = this.timerBarMeta;
    const tColor = tPct > 0.5 ? 0x4ade80 : tPct > 0.25 ? 0xfacc15 : 0xff6b6b;
    this.timerBarGfx
      .clear()
      .fillStyle(tColor, 1)
      .fillRoundedRect(tm.x, tm.y, tm.w * tPct, tm.h, 4);
    this.timerNumText.setText(String(Math.ceil(Math.max(0, this.timeLeft))));
  }

  update(_, delta) {
    if (this.isPaused || this.gameOver) return;
    const dt = delta / 1000;

    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.updateHUD();
      this.endGame();
      return;
    }

    this.spawnTimer += dt;
    if (this.spawnTimer >= this.spawnRate) {
      this.spawnTimer = 0;
      this.spawnBubble();
      if (this.level >= 4) this.spawnBubble();
    }

    this.targetTimer += dt;
    if (this.targetTimer >= 5) {
      this.targetTimer = 0;
      this.pickTarget();
    }

    this.bubbles = this.bubbles.filter((b) => {
      if (!b._alive) return false;
      b.y += b._vy * dt;
      if (b.y < -80) {
        b.destroy();
        return false;
      }
      return true;
    });

    this.updateHUD();
  }

  endGame() {
    if (this.gameOver) return;
    this.gameOver = true;
    this.isPaused = true;
    this.bubbles.forEach((b) => {
      try {
        b.destroy();
      } catch {}
    });
    this.bubbles = [];
    sfx.end();

    const acc = this.clicks ? Math.round((this.hits / this.clicks) * 100) : 0;
    const stars = acc >= 80 ? 3 : acc >= 55 ? 2 : 1;

    const prev = loadStats();
    saveStats({
      bestScore: Math.max(this.score, prev.bestScore || 0),
      bestStreak: Math.max(this.bestStreak, prev.bestStreak || 0),
      bestLevel: Math.max(this.level, prev.bestLevel || 1),
      gamesPlayed: (prev.gamesPlayed || 0) + 1,
    });

    setTimeout(() => {
      this.scene.start("Results", {
        score: this.score,
        acc,
        stars,
        bestCombo: this.bestCombo,
        bestStreak: this.bestStreak,
        level: this.level,
        mode: this.mode,
        praise: PRAISE[Math.floor(Math.random() * PRAISE.length)],
      });
    }, 500);
  }
}
