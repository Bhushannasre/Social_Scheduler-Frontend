import { Link } from "react-router-dom";
import { ArrowRightIcon, CalendarClockIcon, CheckCircle2Icon, HeartIcon, SparklesIcon, TrendingUpIcon } from "lucide-react";
import { PLATFORMS } from "../../assets/assets";
import Globe3D from "./three/Globe3D";
import Tilt from "./three/Tilt";
import { useAuth } from "../../context/useAuth";

const orbitColors = ["#000000", "#0A66C2", "#1877F2", "#E4405F"];

export default function Hero() {
    const { isAuthenticated } = useAuth();

    return (
        <section className="relative overflow-hidden bg-slate-950 text-white -mt-16 pt-16">
            {/* Glow blobs */}
            <div className="blob absolute -top-40 -left-32 size-[520px] rounded-full bg-rose-600/30 blur-[120px] pointer-events-none" />
            <div className="blob absolute top-20 -right-40 size-[480px] rounded-full bg-orange-500/20 blur-[120px] pointer-events-none" style={{ animationDelay: "-5s" }} />
            <div className="blob absolute bottom-0 left-1/3 size-[420px] rounded-full bg-fuchsia-600/20 blur-[120px] pointer-events-none" style={{ animationDelay: "-9s" }} />

            {/* 3D moving grid floor */}
            <div className="grid-floor pointer-events-none" />

            <div className="relative max-w-7xl mx-auto px-5 sm:px-8 pt-16 sm:pt-24 pb-10 grid lg:grid-cols-2 gap-10 items-center">
                {/* Copy */}
                <div className="text-center lg:text-left">
                    <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 backdrop-blur text-rose-300 text-sm px-3.5 py-1.5 rounded-full mb-8">
                        <span className="relative flex size-2">
                            <span className="absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75 animate-ping" />
                            <span className="relative inline-flex size-2 rounded-full bg-rose-500" />
                        </span>
                        AI-Powered Social Media Automation
                    </div>

                    <h1 className="font-serif text-5xl sm:text-6xl md:text-7xl xl:text-[5.5rem] leading-[1.02] tracking-tight">
                        Schedule smarter.
                        <br />
                        <span className="text-shine italic font-semibold">Grow faster.</span>
                    </h1>

                    <p className="mt-7 text-slate-400 text-lg max-w-xl mx-auto lg:mx-0">
                        Create, schedule and auto-engage across every platform — with AI that writes your captions, designs your images and posts while you sleep.
                    </p>

                    <div className="mt-9 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3">
                        <Link
                            to={isAuthenticated ? "/dashboard" : "/login"}
                            className="group relative bg-gradient-to-r from-rose-500 to-orange-500 text-white rounded-full font-medium inline-flex items-center gap-2 text-[15px] px-8 py-3.5 w-full sm:w-auto justify-center shadow-[0_10px_40px_-8px_rgba(244,63,94,0.7)] hover:shadow-[0_14px_50px_-6px_rgba(244,63,94,0.9)] hover:-translate-y-0.5 transition-all"
                        >
                            {isAuthenticated ? "Go to Dashboard" : "Start for free"}
                            <ArrowRightIcon className="size-4 group-hover:translate-x-1 transition-transform" />
                        </Link>
                        <a
                            href="#how-it-works"
                            className="border-glow rounded-full bg-white/5 backdrop-blur text-white/90 font-medium inline-flex items-center gap-2 text-[15px] px-8 py-3.5 w-full sm:w-auto justify-center hover:bg-white/10 transition-all"
                        >
                            See how it works
                        </a>
                    </div>

                    <div className="mt-8 flex items-center justify-center lg:justify-start gap-6 text-sm text-slate-500">
                        <span className="flex items-center gap-1.5"><CheckCircle2Icon className="size-4 text-emerald-400" /> No credit card</span>
                        <span className="flex items-center gap-1.5"><CheckCircle2Icon className="size-4 text-emerald-400" /> Free forever plan</span>
                    </div>
                </div>

                {/* 3D globe + orbiting platforms */}
                <div className="relative mx-auto w-full max-w-[560px] aspect-square" style={{ perspective: "1000px" }}>
                    <Globe3D />

                    {/* Orbit ring with platform icons */}
                    <div className="absolute inset-[6%] orbit pointer-events-none">
                        <div className="absolute inset-0 rounded-full border border-rose-400/25 shadow-[0_0_40px_rgba(244,63,94,0.25)]" />
                        {PLATFORMS.map((p, i) => {
                            const angle = (i / PLATFORMS.length) * Math.PI * 2;
                            return (
                                <div
                                    key={p.id}
                                    className="orbit-item"
                                    style={{ left: `${50 + Math.cos(angle) * 50}%`, top: `${50 + Math.sin(angle) * 50}%`, transform: "translate(-50%, -50%)" }}
                                >
                                    <div className="size-12 rounded-2xl bg-white shadow-[0_10px_30px_rgba(0,0,0,0.4)] flex items-center justify-center" style={{ color: orbitColors[i] }}>
                                        <p.icon className="size-6" />
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Floating glass cards */}
                    <div className="float absolute top-[8%] -left-2 sm:left-0 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md px-4 py-3 shadow-2xl">
                        <div className="flex items-center gap-2 text-xs text-slate-300"><SparklesIcon className="size-3.5 text-rose-300" /> AI caption ready</div>
                        <div className="mt-1 text-sm font-medium">“Launch day is here 🚀”</div>
                    </div>
                    <div className="float-slow absolute bottom-[10%] -right-2 sm:right-0 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md px-4 py-3 shadow-2xl" style={{ animationDelay: "-3s" }}>
                        <div className="flex items-center gap-2 text-xs text-slate-300"><TrendingUpIcon className="size-3.5 text-emerald-300" /> Engagement</div>
                        <div className="mt-1 text-2xl font-semibold tabular-nums">+248%</div>
                    </div>
                </div>
            </div>

            {/* 3D tilting dashboard mockup */}
            <div className="relative max-w-5xl mx-auto px-5 sm:px-8 pb-24" style={{ perspective: "1400px" }}>
                <div style={{ transform: "rotateX(14deg)", transformStyle: "preserve-3d" }}>
                    <Tilt max={8} className="rounded-2xl">
                        <div className="rounded-2xl overflow-hidden border border-white/10 bg-slate-900/80 backdrop-blur-xl shadow-[0_40px_120px_-20px_rgba(244,63,94,0.45)]" style={{ transformStyle: "preserve-3d" }}>
                            {/* Browser chrome */}
                            <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5 bg-white/[0.03]">
                                <div className="size-3 rounded-full bg-rose-400" />
                                <div className="size-3 rounded-full bg-amber-400" />
                                <div className="size-3 rounded-full bg-emerald-400" />
                                <div className="flex-1 mx-4 rounded-md h-5 max-w-xs bg-white/5" />
                            </div>

                            <div className="p-5 sm:p-6" style={{ transformStyle: "preserve-3d" }}>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5 depth-1" style={{ transformStyle: "preserve-3d" }}>
                                    {[
                                        { val: "12", label: "Scheduled", c: "from-rose-500/20" },
                                        { val: "48", label: "Published", c: "from-emerald-500/20" },
                                        { val: "4", label: "Accounts", c: "from-sky-500/20" },
                                        { val: "3", label: "AI Rules", c: "from-amber-500/20" },
                                    ].map((s) => (
                                        <div key={s.label} className={`rounded-xl p-4 bg-gradient-to-br ${s.c} to-transparent border border-white/10`}>
                                            <div className="text-2xl font-bold tabular-nums">{s.val}</div>
                                            <div className="text-xs text-slate-400 mt-1">{s.label}</div>
                                        </div>
                                    ))}
                                </div>

                                <div className="grid sm:grid-cols-5 gap-3">
                                    <div className="sm:col-span-3 rounded-xl p-4 space-y-3 bg-white/[0.03] border border-white/10">
                                        <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest mb-1">Recent Activity</div>
                                        {[
                                            { text: "Post published to LinkedIn & X", time: "2m ago", icon: CheckCircle2Icon, c: "text-emerald-400" },
                                            { text: "AI replied to 3 comments", time: "15m ago", icon: SparklesIcon, c: "text-rose-400" },
                                            { text: "Post scheduled for tomorrow 9am", time: "1h ago", icon: CalendarClockIcon, c: "text-sky-400" },
                                        ].map((item) => (
                                            <div key={item.text} className="flex items-center gap-3">
                                                <item.icon className={`size-4 ${item.c}`} />
                                                <span className="text-sm text-slate-300 flex-1">{item.text}</span>
                                                <span className="text-xs text-slate-500 shrink-0">{item.time}</span>
                                            </div>
                                        ))}
                                    </div>
                                    {/* Bar chart */}
                                    <div className="sm:col-span-2 rounded-xl p-4 bg-white/[0.03] border border-white/10 flex flex-col">
                                        <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest mb-3">Reach this week</div>
                                        <div className="flex-1 flex items-end gap-2 h-24">
                                            {[40, 65, 45, 80, 60, 95, 75].map((h, i) => (
                                                <div key={i} className="flex-1 rounded-t-md bg-gradient-to-t from-rose-600 to-orange-400" style={{ height: `${h}%`, opacity: 0.5 + h / 200 }} />
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Pop-out layer floating above the dashboard */}
                        <div className="hidden sm:flex depth-3 absolute -top-6 -right-6 items-center gap-2 rounded-2xl bg-white text-slate-900 px-4 py-3 shadow-2xl">
                            <HeartIcon className="size-4 text-rose-500 fill-rose-500" />
                            <span className="text-sm font-medium">1,284 new likes</span>
                        </div>
                    </Tilt>
                </div>
            </div>

            {/* Fade into the light sections below */}
            <div className="absolute bottom-0 inset-x-0 h-24 bg-gradient-to-b from-transparent to-slate-50 pointer-events-none" />
        </section>
    );
}
