"use client";
import React, { useState, useCallback, useRef, useEffect } from "react";
import { useDropzone } from "react-dropzone";

export default function AnalyzePage() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [risk, setRisk] = useState(250);
  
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
      type: 'circle' | 'square' | 'triangle';
    }> = [];

    // Create particles
    for (let i = 0; i < 30; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        size: Math.random() * 4 + 2,
        opacity: Math.random() * 0.3 + 0.1,
        color: `hsl(${Math.random() * 60 + 200}, 70%, 60%)`,
        type: ['circle', 'square', 'triangle'][Math.floor(Math.random() * 3)] as any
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
        
        if (particle.type === 'circle') {
          ctx.beginPath();
          ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (particle.type === 'square') {
          ctx.fillRect(particle.x - particle.size/2, particle.y - particle.size/2, particle.size, particle.size);
        } else if (particle.type === 'triangle') {
          ctx.beginPath();
          ctx.moveTo(particle.x, particle.y - particle.size);
          ctx.lineTo(particle.x - particle.size, particle.y + particle.size);
          ctx.lineTo(particle.x + particle.size, particle.y + particle.size);
          ctx.closePath();
          ctx.fill();
        }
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

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
      setError(null);
      setAnalysis(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] },
    multiple: false
  });

  const analyzeImage = async () => {
    if (!imageFile) return;

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('image', imageFile);
    formData.append('risk', risk.toString());

    try {
      const response = await fetch('/api/analyze-image', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Analysis failed');
      }

      setAnalysis(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  const clearAll = () => {
    setImageFile(null);
    setImagePreview(null);
    setAnalysis(null);
    setError(null);
  };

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
          {/* Header */}
          <div className="text-center space-y-8 mb-20">
            <div className="relative">
              {/* Floating Elements */}
              <div className="absolute -top-20 -left-20 w-40 h-40 bg-gradient-to-br from-accent/30 to-blue-500/30 rounded-full blur-3xl animate-pulse"></div>
              <div className="absolute -top-16 -right-16 w-32 h-32 bg-gradient-to-br from-purple-500/30 to-pink-500/30 rounded-full blur-2xl animate-pulse delay-1000"></div>
              
              <h1 className="text-7xl font-black tracking-tight bg-gradient-to-r from-white via-accent to-blue-400 bg-clip-text text-transparent animate-pulse">
                CHART ANALYSIS
              </h1>
              <p className="text-2xl text-sub max-w-4xl mx-auto leading-relaxed mt-8">
                Upload your TradingView chart and let our AI generate a professional trade plan in seconds
              </p>
            </div>
          </div>

          {/* Risk Configuration */}
          <div className="mb-16">
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-accent/20 to-blue-500/20 rounded-3xl blur-xl opacity-50 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div className="relative bg-gradient-to-r from-accent/10 to-blue-500/10 border border-accent/30 rounded-3xl p-12 backdrop-blur-sm">
                <h3 className="text-3xl font-black text-white mb-8 text-center">Risk Configuration</h3>
                <div className="flex items-center justify-center gap-8">
                  <div className="text-center">
                    <label className="block text-white/80 text-lg font-medium mb-4">Risk per Trade ($)</label>
                    <input
                      type="number"
                      value={risk}
                      onChange={(e) => setRisk(Number(e.target.value))}
                      className="w-32 h-16 bg-black/30 border-2 border-accent/50 rounded-2xl text-center text-3xl font-black text-white focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/20 transition-all duration-300"
                      min="50"
                      max="1000"
                      step="50"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Drag & Drop Zone */}
          {!imagePreview && (
            <div className="mb-16">
              <div
                {...getRootProps()}
                className={`relative group cursor-pointer transition-all duration-500 ${
                  isDragActive ? 'scale-105' : 'hover:scale-105'
                }`}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-accent/20 to-blue-500/20 rounded-3xl blur-2xl opacity-50 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="relative bg-gradient-to-r from-accent/10 to-blue-500/10 border-2 border-dashed border-accent/50 rounded-3xl p-20 backdrop-blur-sm text-center group-hover:border-accent group-hover:bg-accent/5 transition-all duration-500">
                  <div className="space-y-8">
                    <div className="w-24 h-24 mx-auto relative">
                      <div className="absolute inset-0 bg-gradient-to-br from-accent/30 to-blue-500/30 rounded-2xl transform rotate-45 group-hover:rotate-90 transition-transform duration-500"></div>
                      <div className="absolute inset-2 bg-gradient-to-br from-accent/50 to-blue-500/50 rounded-xl transform -rotate-45 group-hover:-rotate-90 transition-transform duration-500 flex items-center justify-center">
                        <svg className="w-12 h-12 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="text-3xl font-black text-white mb-4">
                        {isDragActive ? 'Drop your chart here' : 'Upload TradingView Chart'}
                      </h3>
                      <p className="text-xl text-sub leading-relaxed">
                        Drag and drop your chart screenshot, or click to browse
                      </p>
                      <p className="text-lg text-sub/70 mt-4">
                        Supports PNG, JPG, JPEG, and WebP formats
                      </p>
                    </div>
                  </div>
                </div>
                <input {...getInputProps()} />
              </div>
            </div>
          )}

          {/* Image Preview */}
          {imagePreview && (
            <div className="mb-16">
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-3xl blur-xl opacity-50 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="relative bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/30 rounded-3xl p-12 backdrop-blur-sm">
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Chart preview"
                      className="w-full max-h-96 object-contain rounded-2xl border border-green-500/30"
                    />
                    
                    {/* Analysis Button */}
                    <div className="mt-8 text-center">
                      <button
                        onClick={analyzeImage}
                        disabled={loading}
                        className="relative group inline-flex items-center gap-4 px-16 py-5 bg-gradient-to-r from-accent to-blue-500 text-black font-black text-xl rounded-3xl border-4 border-white/20 shadow-2xl hover:shadow-accent/50 transition-all duration-500 hover:scale-110 hover:rotate-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:rotate-0"
                      >
                        {loading ? (
                          <div className="flex items-center gap-4">
                            <div className="w-6 h-6 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                            Analyzing Chart...
                          </div>
                        ) : (
                          <>
                            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                            Analyze Chart & Generate Trade Plan
                          </>
                        )}
                      </button>
                    </div>

                    {/* Clear Button */}
                    <div className="mt-6 text-center">
                      <button
                        onClick={clearAll}
                        className="px-8 py-3 bg-black/30 hover:bg-black/50 text-white rounded-2xl border border-white/20 transition-all duration-300 hover:border-white/40"
                      >
                        Clear & Upload New
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Error Display */}
          {error && (
            <div className="mb-16">
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-red-500/20 to-orange-500/20 rounded-3xl blur-xl opacity-50 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="relative bg-gradient-to-r from-red-500/10 to-orange-500/10 border border-red-500/30 rounded-3xl p-12 backdrop-blur-sm">
                  <div className="flex items-center gap-8">
                    <div className="w-20 h-20 rounded-3xl bg-red-500/20 flex items-center justify-center flex-shrink-0">
                      <svg className="w-10 h-10 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div>
                      <h4 className="font-black text-red-400 text-3xl mb-4">Analysis Error</h4>
                      <p className="text-red-300/80 text-xl">{error}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Analysis Results */}
          {analysis && (
            <div className="mb-16">
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-3xl blur-xl opacity-50 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="relative bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/30 rounded-3xl p-12 backdrop-blur-sm">
                  <div className="flex items-center gap-8 mb-12">
                    <div className="w-24 h-24 relative">
                      <div className="absolute inset-0 bg-gradient-to-br from-green-500/30 to-emerald-500/30 rounded-3xl transform rotate-45"></div>
                      <div className="absolute inset-2 bg-gradient-to-br from-green-500/50 to-emerald-500/50 rounded-2xl transform -rotate-45 flex items-center justify-center">
                        <svg className="w-12 h-12 text-green-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                        </svg>
                      </div>
                    </div>
                    <div>
                      <h2 className="text-5xl font-black text-white">Trade Analysis Complete</h2>
                      <p className="text-white/70 text-xl">AI analysis of your chart screenshot</p>
                    </div>
                  </div>

                  {/* Plan Status */}
                  <div className="bg-black/30 rounded-3xl p-8 border border-white/10 mb-12">
                    <div className="flex items-center gap-6 mb-6">
                      <div className={`w-8 h-8 rounded-full ${
                        analysis.plan?.status === 'PLAN' ? 'bg-green-500' : 
                        analysis.plan?.status === 'NO_TRADE' ? 'bg-red-500' : 
                        analysis.plan?.status === 'WAIT' ? 'bg-yellow-500' : 'bg-gray-500'
                      }`}></div>
                      <span className="font-black text-3xl text-white">
                        {analysis.plan?.status === 'PLAN' ? 'TRADE PLAN AVAILABLE' :
                         analysis.plan?.status === 'NO_TRADE' ? 'NO TRADE SIGNAL' : 
                         analysis.plan?.status === 'WAIT' ? 'WAIT FOR SETUP' : 'ANALYSIS COMPLETE'}
                      </span>
                    </div>
                    
                    {analysis.plan?.reason && (
                      <p className="text-white/70 text-xl">{analysis.plan.reason}</p>
                    )}
                  </div>

                  {/* Trade Details */}
                  {analysis.plan?.status === 'PLAN' && analysis.plan.plan && (
                    <div className="grid lg:grid-cols-2 gap-12 mb-12">
                      {/* Strategy Info */}
                      <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 rounded-3xl p-8">
                        <h3 className="text-3xl font-black text-white mb-8">Strategy Details</h3>
                        <div className="space-y-6">
                          <div className="flex justify-between items-center py-4 border-b border-blue-500/20">
                            <span className="text-white/70 text-xl">Strategy</span>
                            <span className="font-black text-white text-2xl">{analysis.plan.plan.strategy}</span>
                          </div>
                          <div className="flex justify-between items-center py-4 border-b border-blue-500/20">
                            <span className="text-white/70 text-xl">Market Regime</span>
                            <span className="font-black text-white text-2xl capitalize">{analysis.plan.plan.regime}</span>
                          </div>
                          <div className="flex justify-between items-center py-4">
                            <span className="text-white/70 text-xl">EMA Slope</span>
                            <span className="font-black text-white text-2xl">{analysis.plan.plan.slope.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>

                      {/* Trade Levels */}
                      <div className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/20 rounded-3xl p-8">
                        <h3 className="text-3xl font-black text-white mb-8">Trade Levels</h3>
                        <div className="space-y-6">
                          <div className="flex justify-between items-center py-4 border-b border-green-500/20">
                            <span className="text-white/70 text-xl">Entry</span>
                            <span className="font-black text-white text-4xl">{analysis.plan.plan.entry.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between items-center py-4 border-b border-green-500/20">
                            <span className="text-white/70 text-xl">Stop</span>
                            <span className="font-black text-white text-4xl">{analysis.plan.plan.stop.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between items-center py-4 border-b border-green-500/20">
                            <span className="text-white/70 text-xl">TP1</span>
                            <span className="font-black text-white text-4xl">{analysis.plan.plan.tp1.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between items-center py-4">
                            <span className="text-white/70 text-xl">TP2</span>
                            <span className="font-black text-white text-4xl">{analysis.plan.plan.tp2.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Risk & Sizing */}
                  {analysis.plan?.status === 'PLAN' && analysis.plan.plan && (
                    <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-3xl p-12 mb-12">
                      <h3 className="text-3xl font-black text-white mb-10 text-center">Risk & Position Sizing</h3>
                      <div className="grid md:grid-cols-3 gap-10">
                        <div className="text-center">
                          <div className="text-6xl font-black text-purple-400 mb-4">{analysis.plan.plan.stopPts.toFixed(2)}</div>
                          <div className="text-white/70 text-xl">Stop Points</div>
                        </div>
                        <div className="text-center">
                          <div className="text-6xl font-black text-purple-400 mb-4">{analysis.plan.plan.contracts}</div>
                          <div className="text-white/70 text-xl">Contracts</div>
                        </div>
                        <div className="text-center">
                          <div className="text-6xl font-black text-purple-400 mb-4">${risk}</div>
                          <div className="text-white/70 text-xl">Risk per Trade</div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Strategy Notes */}
                  {analysis.plan?.status === 'PLAN' && analysis.plan.plan && (
                    <div className="bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border border-yellow-500/20 rounded-3xl p-8 mb-12">
                      <h3 className="text-3xl font-black text-white mb-8">Strategy Notes</h3>
                      <div className="bg-black/30 rounded-3xl p-8 border border-yellow-500/20">
                        <p className="text-white/90 text-xl leading-relaxed">{analysis.plan.plan.notes}</p>
                      </div>
                    </div>
                  )}

                  {/* Extracted Data Summary */}
                  <div className="bg-gradient-to-r from-indigo-500/10 to-blue-500/10 border border-indigo-500/20 rounded-3xl p-8 mb-12">
                    <h3 className="text-3xl font-black text-white mb-8">Chart Data Extracted</h3>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                      {[
                        { label: "Symbol", value: analysis.extractedData?.SYMBOL, type: "text" },
                        { label: "Current Price", value: analysis.extractedData?.PRICE, type: "number" },
                        { label: "VWAP", value: analysis.extractedData?.VWAP, type: "number" },
                        { label: "OR High", value: analysis.extractedData?.OR_HIGH, type: "number" },
                        { label: "OR Low", value: analysis.extractedData?.OR_LOW, type: "number" },
                        { label: "ATR (5m)", value: analysis.extractedData?.ATR5M, type: "number" }
                      ].map((item, index) => (
                        <div key={index} className="bg-black/30 rounded-3xl p-6 border border-indigo-500/20">
                          <div className="text-indigo-400 text-lg font-medium mb-2">{item.label}</div>
                          <div className="text-white text-2xl font-black">
                            {item.type === "number" && item.value ? item.value.toFixed(2) : item.value}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Raw Analysis Data */}
                  <details className="bg-black/30 rounded-3xl p-8 border border-white/10">
                    <summary className="cursor-pointer font-black text-white text-2xl">View Raw Analysis Data</summary>
                    <div className="mt-8">
                      <pre className="text-sm whitespace-pre-wrap bg-black/50 rounded-3xl p-8 overflow-auto border border-white/10 text-white/80">
                        {JSON.stringify(analysis, null, 2)}
                      </pre>
                    </div>
                  </details>
                </div>
              </div>
            </div>
          )}

          {/* How It Works */}
          <div className="mb-16">
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 rounded-3xl blur-xl opacity-50 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div className="relative bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/30 rounded-3xl p-12 backdrop-blur-sm">
                <h3 className="text-4xl font-black text-white mb-12 text-center">How AI Chart Analysis Works</h3>
                <div className="grid md:grid-cols-3 gap-10 text-xl">
                  <div className="text-center">
                    <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-cyan-500 to-blue-500 text-white text-2xl font-black flex items-center justify-center mx-auto mb-6">1</div>
                    <p className="text-white/70">Upload your TradingView chart screenshot</p>
                  </div>
                  <div className="text-center">
                    <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-cyan-500 to-blue-500 text-white text-2xl font-black flex items-center justify-center mx-auto mb-6">2</div>
                    <p className="text-white/70">AI analyzes chart patterns, levels, and indicators</p>
                  </div>
                  <div className="text-center">
                    <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-cyan-500 to-blue-500 text-white text-2xl font-black flex items-center justify-center mx-auto mb-6">3</div>
                    <p className="text-white/70">Get objective trade plan with entry, stops, and targets</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Disclaimer */}
          <div className="mb-16">
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-red-500/20 to-orange-500/20 rounded-3xl blur-xl opacity-50 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div className="relative bg-gradient-to-r from-red-500/10 to-orange-500/10 border border-red-500/30 rounded-3xl p-12 backdrop-blur-sm">
                <div className="flex items-start gap-10">
                  <div className="w-20 h-20 rounded-3xl bg-red-500/20 flex items-center justify-center flex-shrink-0">
                    <svg className="w-10 h-10 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-black text-red-400 text-3xl mb-8">Important Disclaimer</h4>
                    <p className="text-red-300/80 text-xl leading-relaxed">
                      This is an educational tool only, not financial advice. The AI analysis is for demonstration purposes. 
                      Futures trading involves substantial risk of loss. Always verify signals with your own market analysis 
                      and use proper risk management.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
