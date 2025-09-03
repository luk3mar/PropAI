"use client";
import React, { useEffect, useRef } from "react";

export default function Page() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let animationFrameId: number;
    let particles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      opacity: number;
      color: string;
    }> = [];

    // Create particles
    for (let i = 0; i < 50; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        size: Math.random() * 3 + 1,
        opacity: Math.random() * 0.5 + 0.1,
        color: `hsl(${Math.random() * 60 + 200}, 70%, 60%)`
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      particles.forEach(particle => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        
        if (particle.x < 0 || particle.x > canvas.width) particle.vx *= -1;
        if (particle.y < 0 || particle.y > canvas.height) particle.vy *= -1;
        
        ctx.globalAlpha = particle.opacity;
        ctx.fillStyle = particle.color;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fill();
      });
      
      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Animated Canvas Background */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 w-full h-full pointer-events-none"
        style={{ zIndex: -1 }}
      />

      {/* Geometric Overlay */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-32 h-32 bg-gradient-to-br from-accent/20 to-blue-500/20 rounded-3xl transform rotate-45 animate-pulse"></div>
        <div className="absolute top-40 right-20 w-24 h-24 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-2xl transform -rotate-12 animate-pulse delay-700"></div>
        <div className="absolute bottom-40 left-1/4 w-40 h-40 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 rounded-full transform rotate-90 animate-pulse delay-1000"></div>
        <div className="absolute bottom-20 right-1/3 w-16 h-16 bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-xl transform rotate-180 animate-pulse delay-500"></div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 py-20 px-8">
        <div className="max-w-7xl mx-auto">
          {/* Hero Section */}
          <div className="text-center space-y-16 mb-32">
            <div className="relative">
              {/* Floating Elements */}
              <div className="absolute -top-20 -left-20 w-40 h-40 bg-gradient-to-br from-accent/30 to-blue-500/30 rounded-full blur-3xl animate-pulse"></div>
              <div className="absolute -top-16 -right-16 w-32 h-32 bg-gradient-to-br from-purple-500/30 to-pink-500/30 rounded-full blur-2xl animate-pulse delay-1000"></div>
              
              <h1 className="text-8xl font-black tracking-tight bg-gradient-to-r from-white via-accent to-blue-400 bg-clip-text text-transparent animate-pulse">
                PROP AI
              </h1>
              <p className="text-2xl text-sub max-w-4xl mx-auto leading-relaxed mt-8">
                Revolutionary AI-powered prop trading coach with cutting-edge systematic strategies. 
                Transform your trading with machine learning precision and institutional-grade analysis.
              </p>
            </div>

            {/* CTA Button */}
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-accent to-blue-500 rounded-3xl blur-xl opacity-75 group-hover:opacity-100 transition-opacity duration-500"></div>
              <a 
                href="/analyze" 
                className="relative inline-flex items-center gap-6 px-16 py-6 bg-gradient-to-r from-accent to-blue-500 text-black font-black text-2xl rounded-3xl border-4 border-white/20 shadow-2xl hover:shadow-accent/50 transition-all duration-500 hover:scale-110 hover:rotate-1"
              >
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                LAUNCH ANALYSIS
              </a>
            </div>
          </div>

          {/* Features Grid */}
          <div className="grid lg:grid-cols-3 gap-8 mb-32">
            {[
              {
                icon: "🧠",
                title: "AI-Powered Analysis",
                description: "Advanced machine learning algorithms analyze market patterns with institutional precision",
                gradient: "from-purple-500/20 to-pink-500/20",
                border: "border-purple-500/30"
              },
              {
                icon: "⚡",
                title: "Real-Time Processing",
                description: "Instant chart analysis and trade plan generation in under 3 seconds",
                gradient: "from-blue-500/20 to-cyan-500/20",
                border: "border-blue-500/30"
              },
              {
                icon: "🎯",
                title: "Systematic Strategies",
                description: "Three proven strategies: ORB Retest, VWAP Continuation, and EMA Pullback",
                gradient: "from-green-500/20 to-emerald-500/20",
                border: "border-green-500/30"
              }
            ].map((feature, index) => (
              <div 
                key={index}
                className={`relative group p-8 rounded-3xl bg-gradient-to-br ${feature.gradient} border ${feature.border} backdrop-blur-sm hover:scale-105 transition-all duration-500 hover:shadow-2xl`}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-3xl"></div>
                <div className="relative z-10">
                  <div className="text-6xl mb-6">{feature.icon}</div>
                  <h3 className="text-2xl font-bold text-white mb-4">{feature.title}</h3>
                  <p className="text-sub text-lg leading-relaxed">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Advanced Features Section */}
          <div className="mb-32">
            <h2 className="text-5xl font-black text-center text-white mb-16 bg-gradient-to-r from-accent to-blue-400 bg-clip-text text-transparent">
              CUTTING-EDGE TECHNOLOGY
            </h2>
            
            <div className="grid lg:grid-cols-2 gap-12">
              <div className="space-y-8">
                <div className="flex items-start gap-6">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent/30 to-blue-500/30 flex items-center justify-center flex-shrink-0">
                    <svg className="w-8 h-8 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-3">Volatility Regime Detection</h3>
                    <p className="text-sub text-lg leading-relaxed">
                      Advanced algorithms automatically detect market conditions and adjust strategy parameters for optimal performance.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-6">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500/30 to-pink-500/30 flex items-center justify-center flex-shrink-0">
                    <svg className="w-8 h-8 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-3">Smart Position Sizing</h3>
                    <p className="text-sub text-lg leading-relaxed">
                      AI-optimized contract sizing based on volatility, risk tolerance, and market conditions.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-8">
                <div className="flex items-start gap-6">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-500/30 to-emerald-500/30 flex items-center justify-center flex-shrink-0">
                    <svg className="w-8 h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-3">Real-Time Guardrails</h3>
                    <p className="text-sub text-lg leading-relaxed">
                      Built-in risk management with time windows, VWAP chop detection, and extreme level protection.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-6">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500/30 to-blue-500/30 flex items-center justify-center flex-shrink-0">
                    <svg className="w-8 h-8 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-3">Multi-Strategy Engine</h3>
                    <p className="text-sub text-lg leading-relaxed">
                      Sophisticated strategy selection algorithm that adapts to market conditions and volatility regimes.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Performance Metrics */}
          <div className="mb-32">
            <div className="grid md:grid-cols-4 gap-8">
              {[
                { number: "99.9%", label: "Uptime", color: "from-green-500 to-emerald-500" },
                { number: "<3s", label: "Analysis Time", color: "from-blue-500 to-cyan-500" },
                { number: "3", label: "Strategies", color: "from-purple-500 to-pink-500" },
                { number: "24/7", label: "Availability", color: "from-accent to-blue-500" }
              ].map((metric, index) => (
                <div key={index} className="text-center group">
                  <div className={`text-6xl font-black bg-gradient-to-r ${metric.color} bg-clip-text text-transparent mb-4 group-hover:scale-110 transition-transform duration-300`}>
                    {metric.number}
                  </div>
                  <div className="text-sub text-xl font-medium">{metric.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Final CTA */}
          <div className="text-center">
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-accent/20 to-blue-500/20 rounded-3xl blur-2xl opacity-50 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div className="relative bg-gradient-to-r from-accent/10 to-blue-500/10 border border-accent/30 rounded-3xl p-12 backdrop-blur-sm">
                <h3 className="text-4xl font-black text-white mb-6">
                  READY TO TRANSFORM YOUR TRADING?
                </h3>
                <p className="text-xl text-sub mb-8 max-w-2xl mx-auto">
                  Join the future of prop trading with AI-powered analysis that gives you the edge.
                </p>
                <a 
                  href="/analyze" 
                  className="inline-flex items-center gap-4 px-12 py-5 bg-gradient-to-r from-accent to-blue-500 text-black font-black text-xl rounded-2xl border-2 border-white/20 shadow-2xl hover:shadow-accent/50 transition-all duration-500 hover:scale-110 hover:rotate-1"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  START ANALYSIS NOW
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Action Button */}
      <div className="fixed bottom-8 right-8 z-50">
        <div className="relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-accent to-blue-500 rounded-full blur-xl opacity-75 group-hover:opacity-100 transition-opacity duration-500"></div>
          <a 
            href="/analyze" 
            className="relative w-16 h-16 bg-gradient-to-r from-accent to-blue-500 rounded-full flex items-center justify-center shadow-2xl hover:shadow-accent/50 transition-all duration-500 hover:scale-110 hover:rotate-12"
          >
            <svg className="w-8 h-8 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </a>
        </div>
      </div>
    </div>
  );
}
