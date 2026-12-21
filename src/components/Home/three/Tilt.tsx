import { useRef } from "react";
import type { ReactNode, CSSProperties } from "react";

/** Wrapper that tilts its child in 3D toward the pointer, with a moving glare. */
export default function Tilt({
    children,
    className = "",
    max = 12,
    glare = true,
    style,
}: {
    children: ReactNode;
    className?: string;
    max?: number;
    glare?: boolean;
    style?: CSSProperties;
}) {
    const ref = useRef<HTMLDivElement>(null);

    const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
        const el = ref.current;
        if (!el || e.pointerType === "touch") return;
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        el.style.setProperty("--rx", `${(0.5 - py) * max}deg`);
        el.style.setProperty("--ry", `${(px - 0.5) * max}deg`);
        el.style.setProperty("--gx", `${px * 100}%`);
        el.style.setProperty("--gy", `${py * 100}%`);
    };
    const onLeave = () => {
        const el = ref.current;
        if (!el) return;
        el.style.setProperty("--rx", "0deg");
        el.style.setProperty("--ry", "0deg");
    };

    return (
        <div
            ref={ref}
            onPointerMove={onMove}
            onPointerLeave={onLeave}
            className={`tilt relative ${className}`}
            style={style}
        >
            {children}
            {glare && <div className="tilt-glare pointer-events-none absolute inset-0 rounded-[inherit]" />}
        </div>
    );
}
