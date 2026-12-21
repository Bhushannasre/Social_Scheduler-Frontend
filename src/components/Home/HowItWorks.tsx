import { ArrowRightIcon, CheckCircleIcon } from "lucide-react";
import Tilt from "./three/Tilt";
import Reveal from "./three/Reveal";

const steps = [
    { step: "01", title: "Connect Your Accounts", description: "Link your social profiles in seconds. We support Twitter, LinkedIn, Facebook, and Instagram." },
    { step: "02", title: "Create or Generate Content", description: "Write your own post or let our AI craft a caption and image based on your prompt." },
    { step: "03", title: "Schedule & Publish", description: "Pick a time, select your platforms, and hit schedule. We handle publishing automatically." },
];

export default function HowItWorks() {
    return (
        <section id="how-it-works" className="py-24 bg-white">
            <div className="max-w-5xl mx-auto px-4 sm:px-6">
                <div className="text-center mb-16">
                    <div className="mb-6 inline-flex items-center gap-1.5 bg-red-500/10 border border-red-500/15 text-red-500 text-[11px] font-medium tracking-[0.06em] uppercase px-3.5 py-1.5 rounded-full">
                        <CheckCircleIcon className="size-3" />
                        Simple setup
                    </div>
                    <h2 className="font-serif font-medium text-4xl sm:text-5xl leading-tight text-gray-900">
                        Up and running in <span className="text-red-400 italic">minutes</span>
                    </h2>
                    <p className="mt-5 text-gray-500 max-w-lg mx-auto leading-relaxed">No complicated onboarding, no steep learning curve. Just connect, create, and grow.</p>
                </div>

                <div className="relative grid md:grid-cols-3 gap-6" style={{ perspective: "1200px" }}>
                    {/* glowing connector line */}
                    <div className="hidden md:block absolute top-14 left-[16%] right-[16%] h-px bg-gradient-to-r from-rose-200 via-rose-400 to-rose-200" />
                    {steps.map((s, i) => (
                        <Reveal key={s.step} delay={i * 150}>
                            <Tilt max={16} className="h-full rounded-3xl">
                                <div className="relative h-full rounded-3xl bg-white border border-slate-100 p-7 text-center shadow-[0_20px_60px_-25px_rgba(15,23,42,0.25)]" style={{ transformStyle: "preserve-3d" }}>
                                    <div className="depth-3 relative mx-auto -mt-1 mb-5 size-14 rounded-2xl bg-gradient-to-br from-rose-500 to-orange-400 flex items-center justify-center shadow-xl shadow-rose-500/40">
                                        <span className="text-base font-semibold text-white">{s.step}</span>
                                    </div>
                                    <h3 className="depth-2 relative text-slate-900 font-medium mb-2">{s.title}</h3>
                                    <p className="depth-1 relative text-slate-500 text-sm leading-relaxed">{s.description}</p>
                                    {i < steps.length - 1 && (
                                        <ArrowRightIcon className="hidden md:block absolute -right-5 top-12 size-4 text-rose-300" />
                                    )}
                                </div>
                            </Tilt>
                        </Reveal>
                    ))}
                </div>
            </div>
        </section>
    );
}
