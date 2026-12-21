import Tilt from "./three/Tilt";
import Reveal from "./three/Reveal";
import { CalendarDaysIcon, Wand2Icon, Share2Icon, ZapIcon, BarChart3Icon, HashIcon } from "lucide-react";

const features = [
    {
        icon: CalendarDaysIcon,
        title: "Smart Scheduling",
        description: "Queue posts across all platforms with a single click. Set it once and let us handle the rest.",
        color: "bg-red-50 text-red-500",
    },
    {
        icon: Wand2Icon,
        title: "AI Content Generator",
        description: "Generate on-brand captions and stunning images with our built-in AI. Never stare at a blank page again.",
        color: "bg-red-50 text-red-500",
    },

    {
        icon: BarChart3Icon,
        title: "Activity Dashboard",
        description: "Get a bird's eye view of all published posts, scheduled content, and engagement activity in one place.",
        color: "bg-red-50 text-red-500",
    },
    {
        icon: Share2Icon,
        title: "Multi-Platform",
        description: "Connect Twitter, LinkedIn, Facebook, and Instagram. Post everywhere from one unified workspace.",
        color: "bg-red-50 text-red-500",
    },
    {
        icon: ZapIcon,
        title: "Instant Publishing",
        description: "Need to go live now? Publish immediately or schedule for peak engagement times with full timezone support.",
        color: "bg-red-50 text-red-500",
    },
    {
        icon: HashIcon,
        title: "Hashtag Suggestions",
        description: "Get AI-powered hashtag suggestions to reach a wider audience.",
        color: "bg-red-50 text-red-500",
    },
];

export default function Features() {
    return (
        <section id="features" className="py-24 bg-slate-50">
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
                <div className="text-center mb-16">
                    <div className="mb-6 inline-flex items-center gap-1.5 bg-red-500/10 border border-red-500/15 text-red-500 text-[11px] font-medium tracking-[0.06em] uppercase px-3.5 py-1.5 rounded-full">
                        <ZapIcon className="size-3" />
                        Everything you need
                    </div>
                    <h2 className="font-serif text-4xl sm:text-5xl font-medium leading-tight text-gray-900">
                        Automate your entire
                        <br />
                        <span className="text-red-400 italic">social media workflow</span>
                    </h2>
                    <p className="mt-5 text-gray-500 max-w-xl mx-auto leading-relaxed">From content creation to scheduling — Scheduler handles it all so you can focus on what matters most.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {features.map((f, i) => (
                        <Reveal key={f.title} delay={i * 90}>
                            <Tilt max={14} className="h-full rounded-2xl">
                                <div className="relative h-full bg-white rounded-2xl border border-slate-100 p-6 shadow-sm hover:shadow-2xl hover:shadow-rose-200/50 hover:border-rose-100 transition-shadow overflow-hidden group" style={{ transformStyle: "preserve-3d" }}>
                                    <div className="absolute -top-16 -right-16 size-40 rounded-full bg-gradient-to-br from-rose-200/60 to-orange-100/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                                    <div className="depth-2 relative size-12 rounded-2xl flex items-center justify-center mb-5 bg-gradient-to-br from-rose-500 to-orange-400 text-white shadow-lg shadow-rose-500/30 group-hover:scale-110 transition-transform">
                                        <f.icon className="size-5" />
                                    </div>
                                    <h3 className="depth-1 relative text-slate-900 font-medium mb-2">{f.title}</h3>
                                    <p className="depth-1 relative text-sm text-slate-500/90 leading-relaxed">{f.description}</p>
                                </div>
                            </Tilt>
                        </Reveal>
                    ))}
                </div>
            </div>
        </section>
    );
}
