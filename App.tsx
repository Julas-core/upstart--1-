import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Heatmap from './components/Heatmap';
import LandingPage from './components/LandingPage';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<'landing' | 'app'>('landing');
  const [selectedCategory, setSelectedCategory] = useState<string>('All Categories');
  const [activeView, setActiveView] = useState<string>('Dashboard');
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Updated categories to focus on tech-related problems and easily shippable solutions
  const categories = [
    'All Categories', 
    'Software Development', 
    'Web & Mobile Apps', 
    'AI & Machine Learning', 
    'Small Business Tech', 
    'E-commerce Solutions', 
    'Digital Marketing', 
    'Productivity Tools',
    'Business Automation',
    'Local Business Innovation',
    'Startup Ideas'
  ];

  // Load watchlist from localStorage on initial render
  useEffect(() => {
    try {
      const savedWatchlist = localStorage.getItem('problemWatchlist');
      if (savedWatchlist) {
        setWatchlist(JSON.parse(savedWatchlist));
      }
    } catch (error) {
      console.error("Failed to parse watchlist from localStorage", error);
    }
  }, []);

  // Persist watchlist to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem('problemWatchlist', JSON.stringify(watchlist));
    } catch (error)      {
      console.error("Failed to save watchlist to localStorage", error);
    }
  }, [watchlist]);

  const handleToggleWatchlist = (problemId: string) => {
    setWatchlist(prev => 
      prev.includes(problemId) 
        ? prev.filter(id => id !== problemId) 
        : [...prev, problemId]
    );
  };

  // Handle navigation from landing page to app
  useEffect(() => {
    const handleNavigation = () => {
      setCurrentView('app');
    };
    
    window.addEventListener('navigateToApp', handleNavigation);
    
    return () => {
      window.removeEventListener('navigateToApp', handleNavigation);
    };
  }, []);

  // Removed automatic sidebar closing on resize to allow persistent hamburger menu

  if (currentView === 'landing') {
    return <LandingPage />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-900 text-gray-200 font-sans">
      <Header onMenuToggle={() => setIsSidebarOpen(!isSidebarOpen)} />
      <div className="flex flex-1">
        {/* Overlay */}
        {isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/50 z-40"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}
        
        {/* Sidebar - hidden by default, shown when isSidebarOpen is true */}
        <div 
          className={`fixed z-50 inset-y-0 left-0 transform transition-transform duration-300 ease-in-out
            ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} 
            w-64 bg-gray-900/60 border-r border-gray-700/50`}
        >
          <Sidebar 
            categories={categories}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            activeView={activeView}
            onViewChange={setActiveView}
          />
        </div>
        
        <main className={`flex-1 p-4 md:p-8 overflow-y-auto transition-all duration-300 ease-in-out ${isSidebarOpen ? 'ml-64' : ''}`}>
          {activeView === 'Heatmap' ? (
            <Heatmap categories={categories} />
          ) : (
            <Dashboard 
              selectedCategory={selectedCategory} 
              activeView={activeView}
              watchlist={watchlist}
              onToggleWatchlist={handleToggleWatchlist}
            />
          )}
        </main>
      </div>
    </div>
  );
};

export default App;