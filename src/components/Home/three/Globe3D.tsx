import { useEffect, useRef } from "react";

/**
 * A rotating 3D dot-globe drawn on a 2D canvas (no WebGL / extra deps).
 * Points sit on a Fibonacci sphere, are rotated in 3D and perspective-projected.
 * Glowing arcs travel between random points, like posts going out to the world.
 */
export default function Globe3D({ className = "" }: { className?: string }) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const N = 900;
        const points: [number, number, number][] = [];
        const golden = Math.PI * (3 - Math.sqrt(5));
        for (let i = 0; i < N; i++) {
            const y = 1 - (i / (N - 1)) * 2;
            const r = Math.sqrt(1 - y * y);
            const t = golden * i;
            points.push([Math.cos(t) * r, y, Math.sin(t) * r]);
        }

        type Arc = { a: number; b: number; start: number; dur: number };
        const arcs: Arc[] = [];
        const newArc = (now: number): Arc => ({
            a: Math.floor(Math.random() * N),
            b: Math.floor(Math.random() * N),
            start: now,
            dur: 1800 + Math.random() * 1600,
        });

        let width = 0;
        let height = 0;
        let dpr = 1;
        const resize = () => {
            const rect = canvas.getBoundingClientRect();
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = rect.width;
            height = rect.height;
            canvas.width = width * dpr;
            canvas.height = height * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        resize();
        const ro = new ResizeObserver(resize);
        ro.observe(canvas);

        // Mouse adds a little extra tilt
        let targetTiltX = 0;
        let targetTiltY = 0;
        let tiltX = 0;
        let tiltY = 0;
        const onMove = (e: PointerEvent) => {
            targetTiltY = (e.clientX / window.innerWidth - 0.5) * 0.8;
            targetTiltX = (e.clientY / window.innerHeight - 0.5) * 0.5;
        };
        window.addEventListener("pointermove", onMove);

        let raf = 0;
        let visible = true;
        const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
        io.observe(canvas);

        const rotate = (p: [number, number, number], ry: number, rx: number) => {
            const [x, y, z] = p;
            const cy = Math.cos(ry), sy = Math.sin(ry);
            const x1 = x * cy + z * sy;
            const z1 = -x * sy + z * cy;
            const cx = Math.cos(rx), sx = Math.sin(rx);
            const y2 = y * cx - z1 * sx;
            const z2 = y * sx + z1 * cx;
            return [x1, y2, z2] as const;
        };

        const draw = (now: number) => {
            raf = requestAnimationFrame(draw);
            if (!visible) return;
            tiltX += (targetTiltX - tiltX) * 0.05;
            tiltY += (targetTiltY - tiltY) * 0.05;
            const ry = (reduceMotion ? 0.6 : now * 0.00012) + tiltY;
            const rx = -0.35 + tiltX;

            const R = Math.min(width, height) * 0.42;
            const cx = width / 2;
            const cy = height / 2;
            const fov = 2.6;
            const project = (p: readonly [number, number, number]) => {
                const s = fov / (fov + p[2]);
                return { x: cx + p[0] * R * s, y: cy + p[1] * R * s, s, z: p[2] };
            };

            ctx.clearRect(0, 0, width, height);

            // Atmosphere glow
            const g = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 1.35);
            g.addColorStop(0, "rgba(244,63,94,0.18)");
            g.addColorStop(1, "rgba(244,63,94,0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(cx, cy, R * 1.35, 0, Math.PI * 2);
            ctx.fill();

            // Dots: back ones faint, front ones bright
            for (const p of points) {
                const q = project(rotate(p, ry, rx));
                const front = q.z < 0;
                const depth = (1 - q.z) / 2; // 0 (back) .. 1 (front)
                ctx.fillStyle = front
                    ? `rgba(255,${120 + depth * 80},${130 + depth * 60},${0.35 + depth * 0.6})`
                    : `rgba(148,163,184,${0.08 + depth * 0.12})`;
                const size = (front ? 1.6 : 1) * q.s;
                ctx.fillRect(q.x - size / 2, q.y - size / 2, size, size);
            }

            // Arcs
            if (arcs.length < 7 && Math.random() < 0.04) arcs.push(newArc(now));
            for (let i = arcs.length - 1; i >= 0; i--) {
                const arc = arcs[i];
                const t = (now - arc.start) / arc.dur;
                if (t > 1.4) {
                    arcs.splice(i, 1);
                    continue;
                }
                const A = points[arc.a];
                const B = points[arc.b];
                const steps = 40;
                const head = Math.min(t, 1);
                const tail = Math.max(0, t - 0.4);
                ctx.beginPath();
                let started = false;
                for (let k = 0; k <= steps; k++) {
                    const u = tail + ((head - tail) * k) / steps;
                    // slerp-ish: lerp then normalise, lifted off the surface in the middle
                    let x = A[0] + (B[0] - A[0]) * u;
                    let y = A[1] + (B[1] - A[1]) * u;
                    let z = A[2] + (B[2] - A[2]) * u;
                    const len = Math.hypot(x, y, z) || 1;
                    const lift = 1 + Math.sin(Math.PI * u) * 0.35;
                    x = (x / len) * lift;
                    y = (y / len) * lift;
                    z = (z / len) * lift;
                    const q = project(rotate([x, y, z], ry, rx));
                    if (!started) {
                        ctx.moveTo(q.x, q.y);
                        started = true;
                    } else ctx.lineTo(q.x, q.y);
                }
                const alpha = t > 1 ? Math.max(0, 1 - (t - 1) / 0.4) : 1;
                ctx.strokeStyle = `rgba(251,113,133,${0.85 * alpha})`;
                ctx.lineWidth = 1.4;
                ctx.shadowColor = "rgba(244,63,94,0.9)";
                ctx.shadowBlur = 8;
                ctx.stroke();
                ctx.shadowBlur = 0;
            }
        };
        raf = requestAnimationFrame(draw);

        return () => {
            cancelAnimationFrame(raf);
            ro.disconnect();
            io.disconnect();
            window.removeEventListener("pointermove", onMove);
        };
    }, []);

    return <canvas ref={canvasRef} className={`block w-full h-full ${className}`} aria-hidden="true" />;
}
