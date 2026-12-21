import { Link } from "react-router-dom";
import { ArrowRightIcon } from "lucide-react";

export default function CTA() {
    return (
        <section className="py-20" style={{ background: "#ffffff" }}>
            <div className="max-w-6xl mx-auto px-5 sm:px-8">
                <div
                    className="relative rounded-3xl overflow-hidden p-14 sm:p-20 text-center"
                    style={{ background: "radial-gradient(120% 120% at 50% 0%, #3f0d1a 0%, #0f0a14 60%, #020617 100%)" }}
                >
                    {/* 3D rings */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ perspective: "900px" }}>
                        {[0, 1, 2].map((i) => (
                            <div key={i} className="absolute" style={{ transform: `rotateX(${65 + i * 8}deg) rotateY(${i * 25}deg)`, transformStyle: "preserve-3d" }}>
                                <div className="spin-slow rounded-full border border-rose-400/30" style={{ width: 420 + i * 160, height: 420 + i * 160, animationDuration: `${16 + i * 6}s`, animationDirection: i % 2 ? "reverse" : "normal", boxShadow: "0 0 40px rgba(244,63,94,0.15)" }} />
                            </div>
                        ))}
                    </div>
                    {/* Glow blobs */}
                    <div className="absolute top-0 right-0 w-96 h-96 rounded-full pointer-events-none" style={{ background: "radial-gradient(circle, rgba(239,68,68,0.1) 0%, transparent 70%)" }} />
                    <div className="absolute bottom-0 left-0 w-72 h-72 rounded-full pointer-events-none" style={{ background: "radial-gradient(circle, rgba(239,68,68,0.06) 0%, transparent 70%)" }} />

                    <div className="relative">
                        <div className="mb-6 inline-flex items-center gap-1.5 bg-white/10 border border-white/15 text-rose-200 text-[11px] font-medium tracking-[0.06em] uppercase px-3.5 py-1.5 rounded-full">Ready to grow?</div>
                        <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl leading-tight font-medium text-white">
                            Automate your social
                            <br />
                            <span className="text-shine italic">media today</span>
                        </h2>
                        <p className="mt-6 text-slate-300 max-w-lg mx-auto text-lg">Join thousands of creators and marketers who trust Scheduler to grow their audience on autopilot.</p>

                        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
                            <Link to="/login" className="bg-gradient-to-r from-rose-500 to-orange-500 text-white rounded-full font-semibold shadow-[0_10px_40px_-8px_rgba(244,63,94,0.8)] hover:-translate-y-0.5 transition-all inline-flex items-center gap-2 text-[15px] px-10 py-4 w-full sm:w-auto justify-center">
                                Get Started Free <ArrowRightIcon className="size-4" />
                            </Link>
                            <a href="#pricing" className="border-glow bg-white/5 text-white rounded-full font-medium hover:bg-white/10 inline-flex items-center gap-2 text-[15px] px-10 py-4 w-full sm:w-auto justify-center">
                                View Pricing
                            </a>
                        </div>

                        <p className="mt-6 text-xs text-slate-400">No credit card required · Cancel anytime</p>
                    </div>
                </div>
            </div>
        </section>
    );
}
