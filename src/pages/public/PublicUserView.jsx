import { Link } from 'react-router-dom';
import {
    Sparkles,
    Calendar,
    FileText,
    Phone,
    MapPin,
    ArrowRight,
    Shield,
    Star,
    Clock,
    Users,
    Mail
} from 'lucide-react';

/**
 * PublicUserView — Public-facing overview page.
 * Accessible without login. Shows what the business offers
 * and links to the public booking + contact form.
 */
const PublicUserView = () => {
    const features = [
        {
            icon: Calendar,
            title: 'Book an Appointment',
            description: 'Schedule a service quickly and easily at a time that works for you.',
            cta: 'Book Now',
            href: '/book',
            color: 'indigo',
        },
        {
            icon: FileText,
            title: 'Fill a Contact Form',
            description: 'Have a question or inquiry? Send us your details and we\'ll get back to you.',
            cta: 'Contact Us',
            href: '/contact',
            color: 'purple',
        },
    ];

    const highlights = [
        { icon: Star, label: 'Premium Service Quality' },
        { icon: Clock, label: 'Flexible Scheduling' },
        { icon: Users, label: 'Dedicated Support' },
        { icon: Shield, label: 'Secure & Trusted' },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/30">

            {/* ── Top Nav ─────────────────────────────────────────────── */}
            <header className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-slate-100 shadow-sm">
                <div className="max-w-5xl mx-auto px-6 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
                            <Sparkles className="w-4.5 h-4.5 text-white w-5 h-5" />
                        </div>
                        <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                            CareOps
                        </span>
                    </div>
                    <Link
                        to="/login"
                        className="flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-800 transition-colors px-4 py-2 rounded-xl hover:bg-indigo-50"
                    >
                        <Shield className="w-4 h-4" />
                        Admin Login
                    </Link>
                </div>
            </header>

            {/* ── Hero ────────────────────────────────────────────────── */}
            <section className="max-w-5xl mx-auto px-6 pt-20 pb-16 text-center">
                <div className="inline-flex items-center gap-2 bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold uppercase tracking-widest px-4 py-2 rounded-full mb-8 shadow-sm">
                    <Sparkles className="w-3.5 h-3.5" />
                    Welcome
                </div>
                <h1 className="text-5xl md:text-6xl font-extrabold text-slate-900 mb-6 leading-tight">
                    How can we
                    <span className="block bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                        help you today?
                    </span>
                </h1>
                <p className="text-lg text-slate-500 max-w-xl mx-auto leading-relaxed">
                    Browse our services, book an appointment, or reach out — everything is just a click away.
                </p>
            </section>

            {/* ── Action Cards ─────────────────────────────────────────── */}
            <section className="max-w-4xl mx-auto px-6 pb-20">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {features.map((f) => {
                        const Icon = f.icon;
                        const isIndigo = f.color === 'indigo';
                        return (
                            <Link
                                key={f.title}
                                to={f.href}
                                className={`group relative overflow-hidden rounded-3xl p-8 flex flex-col gap-5 shadow-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl
                                    ${isIndigo
                                        ? 'bg-gradient-to-br from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 shadow-indigo-200'
                                        : 'bg-gradient-to-br from-purple-600 to-purple-700 hover:from-purple-500 hover:to-purple-600 shadow-purple-200'
                                    }`}
                            >
                                {/* Decorative blob */}
                                <div className="absolute top-0 right-0 w-40 h-40 opacity-10 rounded-full bg-white transform translate-x-10 -translate-y-10" />

                                <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center group-hover:bg-white/30 transition-colors">
                                    <Icon className="w-7 h-7 text-white" />
                                </div>

                                <div className="flex-1">
                                    <h2 className="text-2xl font-bold text-white mb-2">{f.title}</h2>
                                    <p className="text-white/70 text-sm leading-relaxed">{f.description}</p>
                                </div>

                                <div className="flex items-center gap-2 text-white font-semibold text-sm group-hover:gap-3 transition-all">
                                    {f.cta}
                                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </section>

            {/* ── Highlights ───────────────────────────────────────────── */}
            <section className="bg-white border-t border-slate-100">
                <div className="max-w-4xl mx-auto px-6 py-16">
                    <h2 className="text-center text-2xl font-bold text-slate-800 mb-10">Why choose us?</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        {highlights.map(({ icon: Icon, label }) => (
                            <div key={label} className="flex flex-col items-center gap-3 text-center p-4 rounded-2xl hover:bg-indigo-50 transition-colors group">
                                <div className="w-12 h-12 bg-indigo-50 group-hover:bg-indigo-100 rounded-2xl flex items-center justify-center transition-colors">
                                    <Icon className="w-6 h-6 text-indigo-600" />
                                </div>
                                <p className="text-sm font-semibold text-slate-700">{label}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Contact Footer ────────────────────────────────────────── */}
            <footer className="bg-slate-900 text-slate-400 py-10">
                <div className="max-w-4xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4 text-sm">
                    <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                            <Sparkles className="w-3.5 h-3.5 text-white" />
                        </div>
                        <span className="text-white font-bold">CareOps</span>
                    </div>
                    <div className="flex items-center gap-6">
                        <Link to="/book" className="hover:text-white transition-colors flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5" /> Book
                        </Link>
                        <Link to="/contact" className="hover:text-white transition-colors flex items-center gap-1.5">
                            <Mail className="w-3.5 h-3.5" /> Contact
                        </Link>
                        <Link to="/login" className="hover:text-white transition-colors flex items-center gap-1.5">
                            <Shield className="w-3.5 h-3.5" /> Admin
                        </Link>
                    </div>
                    <p className="text-slate-600 text-xs">© {new Date().getFullYear()} CareOps. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
};

export default PublicUserView;
