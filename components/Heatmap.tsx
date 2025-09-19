import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, ZoomControl, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet.markercluster';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';
import type { Problem, Solution } from '../types';
import { fetchProblems, generateSolutions } from '../services/geminiService';
import SolutionCard from './SolutionCard';
import { MapIcon, SearchIcon, LightBulbIcon, MapPinIcon, FireIcon } from './icons/AllIcons';

// Fix for default marker icon in bundler environments
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

interface HeatmapProps {
    categories: string[];
}

// Custom component to handle markers and clustering
const ClusterMarkers = ({ problems, onMarkerClick }: { problems: Problem[]; onMarkerClick: (problem: Problem) => void }) => {
    const map = useMap();
    const clusterRef = useRef<any>(null);

    useEffect(() => {
        // Create marker cluster group
        const markerClusterGroup = (L as any).markerClusterGroup({
            chunkedLoading: true,
            maxClusterRadius: 50,
            spiderfyOnMaxZoom: true,
            showCoverageOnHover: false,
            zoomToBoundsOnClick: true
        });
        
        clusterRef.current = markerClusterGroup;
        map.addLayer(markerClusterGroup);

        // Cleanup on unmount
        return () => {
            if (clusterRef.current) {
                map.removeLayer(clusterRef.current);
            }
        };
    }, [map]);

    useEffect(() => {
        const clusterGroup = clusterRef.current;
        if (!clusterGroup) return;

        // Clear existing markers
        clusterGroup.clearLayers();

        // Add markers for each problem
        problems.forEach(problem => {
            if (problem.latitude && problem.longitude) {
                const marker = L.marker([problem.latitude, problem.longitude]);
                marker.bindPopup(`
                    <div class="p-2">
                        <h3 class="font-bold text-gray-800">${problem.title}</h3>
                        <p class="text-sm text-gray-600 mt-1">${problem.locationName || 'Global'}</p>
                        <div class="mt-2">
                            <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                ${problem.category}
                            </span>
                        </div>
                    </div>
                `);
                marker.on('click', () => {
                    onMarkerClick(problem);
                });
                clusterGroup.addLayer(marker);
            }
        });
    }, [problems, onMarkerClick]);

    return null;
};

const Heatmap: React.FC<HeatmapProps> = ({ categories }) => {
    const [problems, setProblems] = useState<Problem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [mapCenter, setMapCenter] = useState<[number, number]>([20, 0]);
    const [mapZoom, setMapZoom] = useState(2);
    const [selectedProblem, setSelectedProblem] = useState<Problem | null>(null);
    const [solutions, setSolutions] = useState<Solution[]>([]);
    const [isLoadingSolutions, setIsLoadingSolutions] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState('All Categories');

    const loadProblems = useCallback(async (location?: string) => {
        setIsLoading(true);
        setSelectedProblem(null);
        setSolutions([]);
        const fetchedProblems = await fetchProblems(location);
        setProblems(fetchedProblems);
        if (location && fetchedProblems.length > 0) {
            const firstProblemWithCoords = fetchedProblems.find(p => p.latitude && p.longitude);
            if (firstProblemWithCoords) {
                const broadLocations = ['united states', 'usa', 'canada', 'china', 'india', 'brazil', 'russia', 'australia', 'germany', 'france', 'united kingdom', 'uk', 'japan', 'europe', 'asia', 'africa', 'america'];
                const isBroadQuery = broadLocations.some(c => location.toLowerCase().includes(c));
                const zoomLevel = isBroadQuery ? 4 : 8;

                setMapCenter([firstProblemWithCoords.latitude!, firstProblemWithCoords.longitude!]);
                setMapZoom(zoomLevel);
            }
        } else if (!location) {
             setMapCenter([20, 0]);
             setMapZoom(2);
        }
        setIsLoading(false);
    }, []);

    useEffect(() => {
        loadProblems();
    }, [loadProblems]);

    useEffect(() => {
        if (selectedProblem) {
            const fetchSolutions = async () => {
                setIsLoadingSolutions(true);
                setSolutions([]);
                const generatedSolutions = await generateSolutions(selectedProblem);
                setSolutions(generatedSolutions);
                setIsLoadingSolutions(false);
            };
            fetchSolutions();
        } else {
            setSolutions([]);
        }
    }, [selectedProblem]);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            loadProblems(searchQuery);
        }
    };

    const handleMarkerClick = useCallback((problem: Problem) => {
        setSelectedProblem(problem);
    }, []);

    const filteredProblems = useMemo(() => {
        if (selectedCategory === 'All Categories') {
            return problems;
        }
        return problems.filter(p => p.category === selectedCategory);
    }, [problems, selectedCategory]);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-full">
            <div className="lg:col-span-1 flex flex-col gap-6 h-full bg-gray-800/50 rounded-xl p-6 border border-gray-700/50">
                <h2 className="text-xl font-bold text-cyan-300 flex items-center">
                    <MapIcon className="w-6 h-6 mr-2" />
                    Problem Heatmap
                </h2>
                
                <form onSubmit={handleSearch} className="flex gap-2">
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search by city or country..."
                        className="flex-grow bg-gray-800/70 border border-gray-700 rounded-lg py-2 px-4 text-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all"
                    />
                    <button type="submit" className="bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                        <SearchIcon className="w-5 h-5" />
                    </button>
                </form>

                 <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Category</label>
                    <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="w-full mt-1 bg-gray-800/70 border border-gray-700 rounded-md py-2 px-3 text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    >
                        {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                </div>


                <div className="flex-1 overflow-y-auto pr-2">
                    <h3 className="text-lg font-semibold text-gray-300 mb-3">
                        {isLoading ? 'Discovering Problems...' : `Found ${filteredProblems.length} Problems`}
                    </h3>
                    {isLoading ? (
                         <div className="space-y-4">
                            {[...Array(5)].map((_, i) => <div key={i} className="h-20 bg-gray-700/50 rounded-lg animate-pulse"></div>)}
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {filteredProblems.length > 0 ? filteredProblems.map(problem => (
                                <div 
                                    key={problem.id}
                                    onClick={() => setSelectedProblem(problem)}
                                    className={`p-3 rounded-lg border cursor-pointer transition-all duration-200 ${selectedProblem?.id === problem.id ? 'bg-cyan-500/20 border-cyan-400/80' : 'bg-gray-700/30 border-gray-700/60 hover:bg-gray-700/50'}`}
                                >
                                    <p className="font-bold text-md text-gray-100">{problem.title}</p>
                                    <div className="flex justify-between items-center mt-2 text-sm text-gray-400">
                                        <div className="flex items-center gap-1 text-gray-400">
                                            <MapPinIcon className="w-4 h-4"/>
                                            <span>{problem.locationName || 'Global'}</span>
                                        </div>
                                        <div className="flex items-center gap-1 text-orange-400" title="Trend Score">
                                            <FireIcon className="w-4 h-4"/>
                                            <span>{problem.trendScore.toFixed(1)}</span>
                                        </div>
                                    </div>
                                </div>
                            )) : (
                                 <div className="text-center text-gray-500 py-8">No problems found for this search.</div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <div className="lg:col-span-2 h-full flex flex-col gap-4">
                 <div className="flex-grow h-[200px] lg:h-[300px] bg-gray-800 rounded-xl overflow-hidden border border-gray-700/50">
                    <MapContainer 
                        center={mapCenter} 
                        zoom={mapZoom} 
                        scrollWheelZoom={true} 
                        style={{ height: '100%', width: '100%', backgroundColor: '#1f2937' }}
                        zoomControl={false}
                    >
                        <TileLayer
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                        />
                        <ClusterMarkers problems={filteredProblems} onMarkerClick={handleMarkerClick} />
                        <ZoomControl position="topright" />
                    </MapContainer>
                </div>
                 {selectedProblem && (
                    <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700/50 flex-grow overflow-y-auto">
                        <h2 className="text-xl font-bold text-cyan-300 mb-4 flex items-center gap-2">
                            <LightBulbIcon className="w-6 h-6"/>
                            AI-Generated Solutions for: {selectedProblem.title}
                        </h2>
                        {isLoadingSolutions ? (
                             <div className="space-y-4">
                               {[...Array(1)].map((_, i) => (
                                   <div key={i} className="bg-gray-700/50 p-4 rounded-lg animate-pulse">
                                       <div className="h-6 w-3/4 bg-gray-600/50 rounded mb-3"></div>
                                       <div className="h-4 w-full bg-gray-600/50 rounded mb-2"></div>
                                   </div>
                               ))}
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {solutions.map((solution, index) => (
                                    <SolutionCard key={index} solution={solution} problem={selectedProblem} />
                                ))}
                                {solutions.length === 0 && <p className="text-gray-500">No solutions generated yet.</p>}
                            </div>
                        )}
                    </div>
                 )}
            </div>
        </div>
    );
};

export default Heatmap;