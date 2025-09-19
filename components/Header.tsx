import React, { useState, useRef, useEffect } from 'react';
import { SearchIcon, BellIcon, SunIcon, MoonIcon, CogIcon, UserIcon, MenuIcon } from './icons/AllIcons';

interface HeaderProps {
  onMenuToggle?: () => void;
}

const Header: React.FC<HeaderProps> = ({ onMenuToggle }) => {
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isDarkMode, setIsDarkMode] = useState(true);
    const profileRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
                setIsProfileOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const toggleDarkMode = () => {
        setIsDarkMode(!isDarkMode);
        // In a real app, you would apply the theme here
    };

    const navigateToLanding = () => {
        const event = new CustomEvent('navigateToApp');
        window.dispatchEvent(event);
    };

    return (
        <header className="flex-shrink-0 bg-gray-900/80 backdrop-blur-sm border-b border-gray-700/50">
            <div className="container mx-auto px-4 md:px-8">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center">
                        {/* Hamburger menu button for all screens */}
                        <button 
                            onClick={onMenuToggle}
                            className="text-gray-400 hover:text-white transition-colors p-1 mr-3"
                        >
                            <MenuIcon className="w-6 h-6" />
                        </button>
                       <div 
                         className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-400 to-blue-500 mr-3 cursor-pointer"
                         onClick={navigateToLanding}
                       ></div>
                        <h1 
                          className="text-xl font-bold text-white cursor-pointer"
                          onClick={navigateToLanding}
                        >
                          Nexus AI
                        </h1>
                    </div>
                    <div className="flex-1 flex justify-center px-4 lg:px-8">
                        <div className="relative w-full max-w-lg">
                            <input
                                type="text"
                                placeholder="Search problems or solutions..."
                                className="w-full bg-gray-800/70 border border-gray-700 rounded-full py-2 pl-10 pr-4 text-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all"
                            />
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <SearchIcon className="w-5 h-5 text-gray-400" />
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <button 
                            onClick={toggleDarkMode}
                            className="text-gray-400 hover:text-white transition-colors p-1 rounded-full hover:bg-gray-700/50"
                        >
                            {isDarkMode ? <SunIcon className="w-6 h-6" /> : <MoonIcon className="w-6 h-6" />}
                        </button>
                        <button className="text-gray-400 hover:text-white transition-colors p-1 rounded-full hover:bg-gray-700/50 relative">
                            <BellIcon className="w-6 h-6" />
                            <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
                        </button>
                        <div className="relative" ref={profileRef}>
                            <button 
                                onClick={() => setIsProfileOpen(!isProfileOpen)}
                                className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
                            >
                                <img
                                    src="https://picsum.photos/40"
                                    alt="User Avatar"
                                    className="w-9 h-9 rounded-full border-2 border-gray-600"
                                />
                            </button>
                            {isProfileOpen && (
                                <div className="absolute right-0 mt-2 w-48 bg-gray-800 border border-gray-700 rounded-lg shadow-lg py-2 z-10">
                                    <div className="px-4 py-2 border-b border-gray-700">
                                        <p className="text-sm font-medium text-white">User Name</p>
                                        <p className="text-xs text-gray-400">user@example.com</p>
                                    </div>
                                    <button className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-700/50 flex items-center gap-2">
                                        <UserIcon className="w-4 h-4" />
                                        Profile
                                    </button>
                                    <button className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-700/50 flex items-center gap-2">
                                        <CogIcon className="w-4 h-4" />
                                        Settings
                                    </button>
                                    <button className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-700/50">
                                        Sign out
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;