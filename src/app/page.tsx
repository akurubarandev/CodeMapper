'use client';

import { useState } from 'react';
import { ArrowRight, FileText, Zap, BarChart3, Shield, Download, Globe, Code, Database, Layers, Palette, Settings, ChevronRight } from 'lucide-react';
import Link from 'next/link';

export default function LandingPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const features = [
    {
      icon: <Zap className="w-6 h-6" />,
      title: "Lightning Fast",
      description: "Real-time visualization with WebAssembly acceleration",
      color: "text-yellow-600"
    },
    {
      icon: <BarChart3 className="w-6 h-6" />,
      title: "Multi-Format",
      description: "JSON, YAML, XML, CSV, TOML, Protobuf, Avro support",
      color: "text-blue-600"
    },
    {
      icon: <Palette className="w-6 h-6" />,
      title: "3D Visualization",
      description: "Interactive 3D graphs with physics-based rendering",
      color: "text-purple-600"
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: "Privacy First",
      description: "Client-side processing, zero data transmission",
      color: "text-green-600"
    },
    {
      icon: <Code className="w-6 h-6" />,
      title: "Code Generation",
      description: "TypeScript, Go, Rust interfaces from your data",
      color: "text-indigo-600"
    },
    {
      icon: <Download className="w-6 h-6" />,
      title: "Export Ready",
      description: "PNG, SVG, PDF export with professional layouts",
      color: "text-pink-600"
    }
  ];

  const visualizations = [
    { name: "Tree", icon: <Layers className="w-5 h-5" />, color: "bg-blue-600" },
    { name: "Radial", icon: <Globe className="w-5 h-5" />, color: "bg-purple-600" },
    { name: "Force", icon: <BarChart3 className="w-5 h-5" />, color: "bg-green-600" },
    { name: "Table", icon: <Database className="w-5 h-5" />, color: "bg-orange-600" },
    { name: "Sankey", icon: <BarChart3 className="w-5 h-5" />, color: "bg-indigo-600" },
    { name: "3D", icon: <Palette className="w-5 h-5" />, color: "bg-pink-600" }
  ];

  const stats = [
    { number: "7+", label: "Data Formats" },
    { number: "6", label: "Visualization Types" },
    { number: "100%", label: "Client-Side" },
    { number: "∞", label: "Data Size" }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50 backdrop-blur-sm bg-white/95">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">CodeMapper</span>
            </div>
            
            <nav className="hidden md:flex items-center space-x-8">
              <a href="#features" className="text-gray-600 hover:text-gray-900 transition-colors duration-200 text-sm font-medium">Features</a>
              <a href="#visualizations" className="text-gray-600 hover:text-gray-900 transition-colors duration-200 text-sm font-medium">Visualizations</a>
              <a href="#stats" className="text-gray-600 hover:text-gray-900 transition-colors duration-200 text-sm font-medium">Stats</a>
            </nav>
            
            <div className="flex items-center space-x-4">
              <Link
                href="/editor"
                className="group relative px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-200 flex items-center space-x-2 text-sm font-medium"
              >
                <span>Launch Editor</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-200" />
              </Link>
            </div>
            
            {/* Mobile menu button */}
            <div className="md:hidden">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="text-gray-600 hover:text-gray-900 transition-colors duration-200"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
        
        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-gray-200 bg-white">
            <div className="px-4 py-4 space-y-4">
              <a href="#features" className="block text-gray-600 hover:text-gray-900 transition-colors duration-200">Features</a>
              <a href="#visualizations" className="block text-gray-600 hover:text-gray-900 transition-colors duration-200">Visualizations</a>
              <a href="#stats" className="block text-gray-600 hover:text-gray-900 transition-colors duration-200">Stats</a>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="py-20 lg:py-32 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-blue-100 text-blue-800 text-sm font-medium mb-8">
              <Zap className="w-4 h-4 mr-2" />
              Next-Gen Data Visualization
      </div>
            
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
              <span className="text-gray-900">Visualize Data</span>
              <br />
              <span className="text-blue-600">Instantly</span>
            </h1>
            
            <p className="text-xl text-gray-600 mb-12 max-w-3xl mx-auto leading-relaxed">
              Transform complex data structures into beautiful, interactive visualizations. 
              <span className="text-gray-900 font-medium"> Zero configuration.</span> 
              <span className="text-gray-900 font-medium"> Maximum insight.</span>
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link
                href="/editor"
                className="group relative px-8 py-4 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all duration-200 flex items-center space-x-3 text-lg font-medium shadow-lg"
              >
                <FileText className="w-5 h-5" />
                <span>Start Visualizing</span>
                <ChevronRight className="w-5 h-5 group-hover:translate-x-0.5 transition-transform duration-200" />
              </Link>
              
              <button className="px-8 py-4 border border-gray-300 rounded-xl hover:border-gray-400 hover:bg-gray-50 transition-all duration-200 text-lg font-medium">
                View Demo
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section id="stats" className="py-16 bg-white border-y border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl lg:text-4xl font-bold text-blue-600 mb-2">
                  {stat.number}
                </div>
                <div className="text-gray-600 text-sm font-medium">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 lg:py-32 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-gray-100 text-gray-800 text-sm font-medium mb-6">
              <Settings className="w-4 h-4 mr-2" />
              Powered by Advanced Technology
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6 text-gray-900">
              Built for the Future
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Experience data visualization like never before with cutting-edge technology and intuitive design.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="group relative p-8 rounded-2xl bg-white border border-gray-200 hover:border-gray-300 transition-all duration-200 shadow-sm hover:shadow-md">
                <div className={`w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center mb-6 group-hover:scale-105 transition-transform duration-200 ${feature.color}`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-4 text-gray-900">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
                </div>
      </section>

      {/* Visualizations Section */}
      <section id="visualizations" className="py-20 lg:py-32 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6 text-gray-900">
              Multiple Perspectives
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Choose the perfect visualization for your data structure and analysis needs.
            </p>
            </div>
            
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {visualizations.map((viz, index) => (
              <div key={index} className="group text-center p-6 rounded-xl bg-white border border-gray-200 hover:border-gray-300 transition-all duration-200 shadow-sm hover:shadow-md">
                <div className={`w-12 h-12 mx-auto mb-4 rounded-xl ${viz.color} flex items-center justify-center group-hover:scale-105 transition-transform duration-200`}>
                  <div className="text-white">
                    {viz.icon}
                  </div>
                </div>
                <h3 className="text-sm font-semibold text-gray-900 mb-2">
                  {viz.name}
                </h3>
                <p className="text-xs text-gray-600">
                  Interactive {viz.name.toLowerCase()} view
                </p>
              </div>
            ))}
            </div>
          </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 lg:py-32 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-blue-100 text-blue-800 text-sm font-medium mb-8">
            <Zap className="w-4 h-4 mr-2" />
            Ready to Transform Your Data?
      </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6 text-gray-900">
            Start Visualizing Today
          </h2>
          
          <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto">
            Join thousands of developers and data analysts who trust CodeMapper for their visualization needs.
          </p>
          
          <Link
            href="/editor"
            className="group relative inline-flex items-center px-8 py-4 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all duration-200 text-lg font-medium shadow-lg"
          >
            <FileText className="w-5 h-5 mr-3" />
            <span>Launch CodeMapper</span>
            <ChevronRight className="w-5 h-5 ml-3 group-hover:translate-x-0.5 transition-transform duration-200" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <FileText className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold">CodeMapper</span>
              </div>
              <p className="text-gray-400 mb-6 max-w-md">
                Next-generation data visualization platform built for developers, analysts, and data enthusiasts.
              </p>
              <p className="text-gray-500 text-sm">
                © 2025 CodeMapper. Built with Next.js, React, and TypeScript by Kurubaran Anandhan.
              </p>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold mb-4 text-white">Product</h4>
              <ul className="space-y-3 text-gray-400">
                <li><a href="/editor" className="hover:text-white transition-colors duration-200">Editor</a></li>
                <li><a href="#features" className="hover:text-white transition-colors duration-200">Features</a></li>
                <li><a href="#visualizations" className="hover:text-white transition-colors duration-200">Visualizations</a></li>
                <li><a href="#stats" className="hover:text-white transition-colors duration-200">Stats</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold mb-4 text-white">Resources</h4>
              <ul className="space-y-3 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors duration-200">Documentation</a></li>
                <li><a href="#" className="hover:text-white transition-colors duration-200">API Reference</a></li>
                <li><a href="#" className="hover:text-white transition-colors duration-200">Examples</a></li>
                <li><a href="#" className="hover:text-white transition-colors duration-200">Support</a></li>
              </ul>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
