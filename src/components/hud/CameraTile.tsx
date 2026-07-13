import { useEffect, useRef } from "react";
import { Camera, Maximize2, Volume2, VolumeX, Circle, Move3d, Wifi } from "lucide-react";

export type Detection = {
  label: string;
  confidence: number;
  distance?: string;
  level: 1 | 2 | 3;
  x: number; // 0-100 %
  y: number;
  w: number;
  h: number;
};

export type CameraFeed = {
  id: string;
  location: string;
  fps: number;
  latency: number;
  confidence: number;
  aiOn: boolean;
  health: number;
  detections: Detection[];
  ptz?: boolean;
};

const levelColor = (l: 1 | 2 | 3) =>
  l === 3 ? "var(--red-glow)" : l === 2 ? "var(--amber-glow)" : "var(--cyan-glow)";

export function CameraTile({
  cam,
  emphasized,
  onFullscreen,
}: {
  cam: CameraFeed;
  emphasized?: boolean;
  onFullscreen?: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Fake "video" — animated gradient noise + slow pan
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let t = 0;
    const seed = cam.id.split("").reduce((a, c) => a + c.charCodeAt(0), 0);

    const draw = () => {
      t += 0.008;
      const w = (canvas.width = canvas.clientWidth);
      const h = (canvas.height = canvas.clientHeight);

      // Base gradient — night IR feel
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, `hsl(${(seed * 7) % 360 * 0.1 + 200}, 30%, 8%)`);
      grad.addColorStop(1, `hsl(${(seed * 5) % 360 * 0.1 + 220}, 20%, 14%)`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Terrain silhouette
      ctx.fillStyle = "rgba(10,20,30,0.7)";
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 20) {
        const y = h * 0.55 + Math.sin((x + t * 60 + seed) * 0.01) * 20 + Math.cos((x + seed) * 0.005) * 10;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // Moving figures (dots)
      const n = 4 + (seed % 3);
      for (let i = 0; i < n; i++) {
        const px = (Math.sin(t + i * 1.7 + seed) * 0.4 + 0.5) * w;
        const py = h * 0.55 + Math.sin((px + t * 80) * 0.02) * 20 + 10 + i * 2;
        ctx.fillStyle = "rgba(180,210,220,0.6)";
        ctx.beginPath();
        ctx.arc(px, py, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Scan grain
      ctx.fillStyle = "rgba(120,200,220,0.03)";
      for (let y = 0; y < h; y += 2) ctx.fillRect(0, y, w, 1);

      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [cam.id]);

  const critical = cam.detections.some((d) => d.level === 3);
  const border = critical
    ? "border-red-glow shadow-[0_0_30px_-4px_var(--red-glow)] animate-pulse-red"
    : emphasized
    ? "border-primary/70 shadow-[0_0_24px_-4px_var(--cyan-glow)]"
    : "border-border";

  return (
    <div className={`hud-panel hud-corner scanline rounded overflow-hidden group relative border ${border} transition-all`}>
      {/* Video area */}
      <div className="relative aspect-video bg-black">
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

        {/* Detections */}
        {cam.detections.map((d, i) => (
          <div
            key={i}
            className="absolute pointer-events-none"
            style={{
              left: `${d.x}%`,
              top: `${d.y}%`,
              width: `${d.w}%`,
              height: `${d.h}%`,
              border: `1px solid ${levelColor(d.level)}`,
              boxShadow: `0 0 12px ${levelColor(d.level)}`,
            }}
          >
            {/* corners */}
            {[
              "top-0 left-0",
              "top-0 right-0",
              "bottom-0 left-0",
              "bottom-0 right-0",
            ].map((pos, k) => (
              <span
                key={k}
                className={`absolute ${pos} h-2 w-2`}
                style={{
                  borderColor: levelColor(d.level),
                  borderStyle: "solid",
                  borderWidth: 0,
                  borderTopWidth: pos.includes("top") ? 1 : 0,
                  borderBottomWidth: pos.includes("bottom") ? 1 : 0,
                  borderLeftWidth: pos.includes("left") ? 1 : 0,
                  borderRightWidth: pos.includes("right") ? 1 : 0,
                }}
              />
            ))}
            <div
              className="absolute -top-5 left-0 whitespace-nowrap px-1.5 py-0.5 text-[9px] font-mono font-bold uppercase tracking-wider"
              style={{
                background: `${levelColor(d.level)}`,
                color: "#0a0f17",
              }}
            >
              {d.label} · {Math.round(d.confidence * 100)}%
              {d.distance ? ` · ${d.distance}` : ""}
            </div>
          </div>
        ))}

        {/* Top overlay */}
        <div className="absolute inset-x-0 top-0 flex items-center justify-between px-2 py-1.5 bg-gradient-to-b from-black/80 to-transparent">
          <div className="flex items-center gap-2">
            <Circle className="h-2 w-2 fill-red-glow text-red-glow animate-blink" />
            <span className="font-mono text-[10px] uppercase tracking-widest text-white">
              REC · {cam.id}
            </span>
            <span className="hidden md:inline text-[10px] font-mono text-muted-foreground">{cam.location}</span>
          </div>
          <div className="flex items-center gap-1.5 font-mono text-[9px] text-muted-foreground">
            <span>AI {cam.aiOn ? "◉" : "○"}</span>
            <span>{cam.fps}fps</span>
            <span>{cam.latency}ms</span>
          </div>
        </div>

        {/* Bottom overlay */}
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between px-2 py-1.5 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="flex items-center gap-2">
            <IconBtn icon={Move3d} />
            <IconBtn icon={VolumeX} />
            <IconBtn icon={Wifi} />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[9px] text-muted-foreground">CONF {Math.round(cam.confidence * 100)}%</span>
            <button onClick={onFullscreen}>
              <Maximize2 className="h-3.5 w-3.5 text-primary" />
            </button>
          </div>
        </div>

        {/* Crosshair */}
        <div className="absolute inset-0 pointer-events-none opacity-30">
          <div className="absolute left-1/2 top-0 bottom-0 w-px bg-primary/40" />
          <div className="absolute top-1/2 left-0 right-0 h-px bg-primary/40" />
        </div>
      </div>
    </div>
  );
}

function IconBtn({ icon: Icon }: { icon: typeof Camera }) {
  return (
    <button className="rounded border border-primary/30 bg-black/50 p-1 hover:bg-primary/20 hover:border-primary">
      <Icon className="h-3 w-3 text-primary" />
    </button>
  );
}

// Volume2 imported for potential toggle usage
void Volume2;
