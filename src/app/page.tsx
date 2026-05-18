"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FileText,
  BarChart3,
  Share2,
  GripVertical,
  ArrowRight,
  Zap,
  Shield,
  Smartphone,
} from "lucide-react";

export default function HomePage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => {
        if (r.ok) router.replace("/dashboard");
        else setChecking(false);
      })
      .catch(() => setChecking(false));
  }, [router]);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-gray-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">FormCraft</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="btn-secondary">
              Log in
            </Link>
            <Link href="/register" className="btn-primary">
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="py-20 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl font-bold text-gray-900 mb-6 leading-tight">
              Build beautiful forms
              <br />
              <span className="text-primary-600">without writing code</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Create professional forms with drag-and-drop, share them with a
              link, and get powerful analytics on your responses.
            </p>
            <Link href="/register" className="btn-primary text-lg px-8 py-3.5 gap-2">
              Start Building for Free <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </section>

        <section className="py-16 px-4 bg-white">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
              Everything you need to collect data
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  icon: GripVertical,
                  title: "Drag & Drop Builder",
                  desc: "16+ field types with validation, conditional logic, and customizable themes.",
                },
                {
                  icon: Share2,
                  title: "Easy Sharing",
                  desc: "Share via link, embed code, or QR code. Works on any device.",
                },
                {
                  icon: BarChart3,
                  title: "Response Analytics",
                  desc: "Charts, summaries, and exportable data for every question.",
                },
                {
                  icon: Zap,
                  title: "Conditional Logic",
                  desc: "Show or hide fields based on previous answers.",
                },
                {
                  icon: Shield,
                  title: "Spam Protection",
                  desc: "Limit responses per IP, set max submissions, or close by date.",
                },
                {
                  icon: Smartphone,
                  title: "Mobile Optimized",
                  desc: "Forms look great on every screen size, automatically.",
                },
              ].map((f, i) => (
                <div key={i} className="card p-6">
                  <f.icon className="w-10 h-10 text-primary-600 mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {f.title}
                  </h3>
                  <p className="text-gray-600">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Ready to build your first form?
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              Join FormCraft and start collecting responses in minutes.
            </p>
            <Link href="/register" className="btn-primary text-lg px-8 py-3.5">
              Get Started
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-gray-200 bg-white py-8 px-4">
        <div className="max-w-6xl mx-auto text-center text-gray-500 text-sm">
          &copy; {new Date().getFullYear()} FormCraft. Built with love.
        </div>
      </footer>
    </div>
  );
}
