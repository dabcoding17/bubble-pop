import { useEffect, useRef, useState } from "react";
import Phaser from "phaser";
import { gameConfig } from "../Game/config";

export default function GameContainer() {
  const mountRef = useRef(null);
  const gameRef = useRef(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!mountRef.current || gameRef.current) return;

    const el = mountRef.current;
    const w = Math.min(el.clientWidth || 420, 520);
    const h = Math.round(w * 1.52);

    gameRef.current = new Phaser.Game({
      type: Phaser.AUTO,
      width: w,
      height: h,
      parent: el,
      backgroundColor: "#0d0a2e",
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: w,
        height: h,
      },
      scene: [BootScene, MenuScene, GameScene, ResultsScene],
      render: { antialias: true, pixelArt: false },
      input: { activePointers: 4 },
    });

    setTimeout(() => setLoading(false), 1200);

    const onResize = () => {
      if (!gameRef.current) return;
      const nw = Math.min(el.clientWidth || 420, 520);
      const nh = Math.round(nw * 1.52);
      gameRef.current.scale.resize(nw, nh);
    };
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, []);

  return (
    <div
      style={{
        width: "100%",
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#07050f",
        padding: "12px 0",
      }}
    >
      <div style={{ position: "relative", width: "100%", maxWidth: 520 }}>
        {loading && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 10,
              borderRadius: 14,
              background: "#0d0a2e",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 16,
              minHeight: 400,
            }}
          >
            <div style={{ display: "flex", gap: 12 }}>
              {["#ff6b6b", "#4ec9ff", "#6bff8e"].map((c, i) => (
                <div
                  key={i}
                  style={{
                    width: 13,
                    height: 13,
                    borderRadius: "50%",
                    background: c,
                    animation: `bp-pulse 0.8s ${i * 0.16}s ease-in-out infinite alternate`,
                  }}
                />
              ))}
            </div>
            <p
              style={{
                color: "rgba(255,255,255,0.45)",
                fontFamily: "system-ui",
                fontSize: 14,
                margin: 0,
              }}
            >
              Loading Bubble Pop...
            </p>
          </div>
        )}
        <div
          ref={mountRef}
          style={{ width: "100%", borderRadius: 14, overflow: "hidden" }}
        />
      </div>

      <style>{`
        @keyframes bp-pulse {
          from { transform: scale(0.55); opacity: 0.35; }
          to   { transform: scale(1.2);  opacity: 1; }
        }
        canvas { display: block !important; border-radius: 14px; }
        * { box-sizing: border-box; }
      `}</style>
    </div>
  );
}
