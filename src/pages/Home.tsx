import Navbar from "../components/Home/Navbar";
import Hero from "../components/Home/Hero";
import Features from "../components/Home/Features";
import HowItWorks from "../components/Home/HowItWorks";
import Testimonials from "../components/Home/Testimonials";
import Pricing from "../components/Home/Pricing";
import CTA from "../components/Home/CTA";
import Footer from "../components/Home/Footer";
import Reveal from "../components/Home/three/Reveal";

export default function Landing() {
    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 font-sans overflow-x-hidden">
            <Navbar />
            <Hero />
            <Features />
            <HowItWorks />
            <Reveal>
                <Testimonials />
            </Reveal>
            <Reveal>
                <Pricing />
            </Reveal>
            <Reveal>
                <CTA />
            </Reveal>
            <Footer />
        </div>
    );
}
