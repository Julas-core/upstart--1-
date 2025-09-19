import React from 'react';
import { LightBulbIcon, ChartBarIcon, KeyIcon, BookmarkIcon, LinkIcon, MapPinIcon, ArrowUpIcon } from './icons/AllIcons';
import Lightning from './Lightning';
import './Lightning.css';

const LandingPage: React.FC = () => {
  const features = [
    {
      icon: <LightBulbIcon className="w-8 h-8 text-cyan-400" />,
      title: "AI-Powered Problem Discovery",
      description: "Automatically identify trending problems using advanced AI analysis of online discussions and forums."
    },
    {
      icon: <ChartBarIcon className="w-8 h-8 text-cyan-400" />,
      title: "Sentiment & Trend Analysis",
      description: "Understand problem sentiment and trending patterns with our comprehensive data visualization tools."
    },
    {
      icon: <KeyIcon className="w-8 h-8 text-cyan-400" />,
      title: "Solution Generation",
      description: "Get AI-generated solutions with effectiveness scores and no-code builder prompts for rapid prototyping."
    },
    {
      icon: <BookmarkIcon className="w-8 h-8 text-cyan-400" />,
      title: "Problem Watchlist",
      description: "Save and track problems that interest you with our personalized watchlist feature."
    },
    {
      icon: <LinkIcon className="w-8 h-8 text-cyan-400" />,
      title: "Source Integration",
      description: "Access original sources and discussions to dive deeper into problem contexts and communities."
    },
    {
      icon: <MapPinIcon className="w-8 h-8 text-cyan-400" />,
      title: "Geospatial Insights",
      description: "Discover location-based problem patterns with our interactive heatmap visualization."
    }
  ];

  const categories = [
    "Software Development",
    "Web & Mobile Apps", 
    "AI & Machine Learning",
    "Small Business Tech",
    "E-commerce Solutions",
    "Digital Marketing",
    "Productivity Tools",
    "Business Automation"
  ];

  const steps = [
    {
      number: "01",
      title: "Discover Problems",
      description: "Our AI scans the web to find trending problems in your areas of interest."
    },
    {
      number: "02", 
      title: "Analyze & Evaluate",
      description: "Review detailed problem analysis with sentiment scores, trends, and community insights."
    },
    {
      number: "03",
      title: "Build Solutions",
      description: "Generate AI-powered solutions with effectiveness scores and actionable no-code prompts."
    }
  ];

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-black">
        {/* Lightning Effect */}
        <div style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0 }}>
          <Lightning
            hue={220}
            xOffset={0}
            speed={1}
            intensity={1}
            size={1}
            fadeEdges={true}
            backgroundColor="#000000"
          />
        </div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI1IiBoZWlnaHQ9IjUiPgo8cmVjdCB3aWR0aD0iNSIgaGVpZ2h0PSI1IiBmaWxsPSIjMzMzIj48L3JlY3Q+CjxwYXRoIGQ9Ik0wIDVMNSAwWk02IDRMNCA2Wk0tMSAxTDEgLTFaIiBzdHJva2U9IiM0NDRiNTIiIHN0cm9rZS13aWR0aD0iMSI+PC9wYXRoPgo8L3N2Zz4=')] opacity-20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-36">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight">
              <span className="block text-white">Unlock Innovation with</span>
              <span className="block bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent mt-2">
                AI-Powered Problem Solving
              </span>
            </h1>
            <p className="mt-6 max-w-2xl mx-auto text-xl text-gray-300">
              Discover trending problems, generate innovative solutions, and accelerate your path from ideation to MVP with our cutting-edge AI platform.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4">
              <button 
                onClick={() => {
                  const event = new CustomEvent('navigateToApp');
                  window.dispatchEvent(event);
                }}
                className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300"
              >
                Start Solving Problems
              </button>
              <button className="px-8 py-4 bg-gray-800 hover:bg-gray-700 text-white font-semibold rounded-xl border border-gray-700 hover:border-gray-600 transition-all duration-300">
                View Demo
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Problem Categories */}
      <section className="py-16 bg-gray-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-white">Specialized Problem Domains</h2>
            <p className="mt-4 max-w-2xl mx-auto text-xl text-gray-300">
              Our AI specializes in identifying challenges across key technology sectors
            </p>
          </div>
          <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.map((category, index) => (
              <div 
                key={index}
                className="bg-gray-700/40 p-6 rounded-xl border border-gray-600 hover:border-cyan-500/50 transition-all duration-300 hover:bg-gray-700/60"
              >
                <div className="text-center">
                  <div className="w-12 h-12 bg-cyan-500/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <LightBulbIcon className="w-6 h-6 text-cyan-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-white">{category}</h3>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-white">Powerful Features</h2>
            <p className="mt-4 max-w-2xl mx-auto text-xl text-gray-300">
              Everything you need to discover, analyze, and solve real-world problems
            </p>
          </div>
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="bg-gray-800/50 p-8 rounded-2xl border border-gray-700 hover:border-cyan-500/50 transition-all duration-300 hover:bg-gray-800/70"
              >
                <div className="flex items-center justify-center w-16 h-16 bg-cyan-500/10 rounded-xl mb-6">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                <p className="text-gray-300">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-gray-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-white">How It Works</h2>
            <p className="mt-4 max-w-2xl mx-auto text-xl text-gray-300">
              Transform problem discovery into actionable solutions in three simple steps
            </p>
          </div>
          <div className="mt-16 space-y-12 lg:space-y-0 lg:flex lg:items-center lg:justify-between">
            {steps.map((step, index) => (
              <div key={index} className="lg:w-1/3 px-4">
                <div className="text-center">
                  <div className="relative inline-flex items-center justify-center">
                    <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full blur-md opacity-30"></div>
                    <div className="relative w-20 h-20 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 flex items-center justify-center text-white font-bold text-2xl">
                      {step.number}
                    </div>
                  </div>
                  <h3 className="mt-8 text-2xl font-bold text-white">{step.title}</h3>
                  <p className="mt-4 text-gray-300">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="bg-gradient-to-r from-gray-800 to-gray-900 border border-gray-700 rounded-3xl p-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white">
              Ready to Solve Tomorrow's Problems Today?
            </h2>
            <p className="mt-4 text-xl text-gray-300 max-w-2xl mx-auto">
              Join thousands of innovators using Nexus AI to discover opportunities and build impactful solutions.
            </p>
            <div className="mt-10">
              <button 
                onClick={() => {
                  const event = new CustomEvent('navigateToApp');
                  window.dispatchEvent(event);
                }}
                className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 text-lg"
              >
                Get Started Now
              </button>
            </div>
            <p className="mt-6 text-gray-400">
              No credit card required. Start free today.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex justify-center">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-cyan-400 to-blue-500"></div>
            </div>
            <p className="mt-4 text-gray-400">
              &copy; {new Date().getFullYear()} Nexus AI Problem Solver. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;