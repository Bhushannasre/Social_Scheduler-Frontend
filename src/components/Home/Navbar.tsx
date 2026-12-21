import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRightIcon } from "lucide-react";
import { useAuth } from "../../context/useAuth";

export default function Navbar() {
    const { isAuthenticated } = useAuth();
    // Dark glass over the 3D hero, white once the page scrolls past it
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.85);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    const link = scrolled ? "text-slate-500 hover:text-slate-900" : "text-slate-300 hover:text-white";

    return (
        <nav
            className={`sticky top-0 z-50 backdrop-blur-lg border-b transition-colors duration-300 ${
                scrolled ? "bg-white/80 border-slate-100" : "bg-slate-950/40 border-white/5"
            }`}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
                <Link to="/" onClick={() => scrollTo(0, 0)} className="flex items-center gap-2">
                    <img src="/logo.svg" alt="logo" className="size-7" />
                    <span className={`text-xl lg:text-2xl font-medium font-serif transition-colors ${scrolled ? "text-slate-800" : "text-white"}`}>Scheduler</span>
                </Link>
                <div className="hidden md:flex items-center gap-8 text-sm">
                    <a href="#features" className={link}>Features</a>
                    <a href="#how-it-works" className={link}>How it works</a>
                    <a href="#pricing" className={link}>Pricing</a>
                </div>

                {isAuthenticated ? (
                    <Link to="/dashboard" className="flex items-center gap-1.5 text-sm font-medium bg-gradient-to-r from-rose-500 to-orange-500 text-white px-4 py-2 rounded-full shadow-md shadow-rose-500/30 hover:shadow-rose-500/50">
                        Go to Dashboard <ArrowRightIcon className="size-3.5" />
                    </Link>
                ) : (
                    <div className="flex items-center gap-3">
                        <Link to="/login" className={`text-sm hidden sm:block ${link}`}>
                            Sign In
                        </Link>
                        <Link to="/login" className="flex items-center gap-1.5 text-sm bg-gradient-to-r from-rose-500 to-orange-500 text-white px-4 py-2 rounded-full shadow-md shadow-rose-500/30 hover:shadow-rose-500/50">
                            Get Started <ArrowRightIcon className="size-3.5" />
                        </Link>
                    </div>
                )}
            </div>
        </nav>
    );
}
