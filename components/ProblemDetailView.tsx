import React from 'react';
import type { Problem, Solution } from '../types';
import { Sentiment } from '../types';
import SolutionCard from './SolutionCard';
import { LightBulbIcon, LinkIcon } from './icons/AllIcons';

interface ProblemDetailViewProps {
    problem: Problem | null;
    solutions: Solution[];
    isLoading: boolean;
}

const ProblemDetailView: React.FC<ProblemDetailViewProps> = ({ problem, solutions, isLoading }) => {
    if (!problem) {
        return (
            <div className="h-full flex items-center justify-center bg-gray-800/50 rounded-2xl border border-gray-700/50 shadow-lg">
                <p className="text-gray-400 text-lg">Select a problem to see details</p>
            </div>
        );
    }
    
    const getSentimentColor = (sentiment: Sentiment) => {
        switch (sentiment) {
            case Sentiment.Positive: return 'text-green-400';
            case Sentiment.Negative: return 'text-red-400';
            default: return 'text-yellow-400';
        }
    }
    
    return (
        <div className="bg-gray-800/50 rounded-2xl p-6 md:p-8 border border-gray-700/50 h-full overflow-y-auto shadow-lg">
            <span className="text-sm font-semibold bg-gray-600/50 text-gray-300 py-1.5 px-3 rounded-full">{problem.category}</span>
            <h1 className="text-3xl font-bold my-5 text-white">{problem.title}</h1>
            
            <div className="flex flex-wrap gap-x-8 gap-y-3 text-gray-400 mb-7">
                <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-300">Sentiment:</span>
                    <span className={getSentimentColor(problem.sentiment)}>{problem.sentiment} ({problem.sentimentScore.toFixed(2)})</span>
                </div>
                <div className="flex items-center gap-2">
                     <span className="font-semibold text-gray-300">Trend Score:</span>
                    <span className="text-orange-400">{problem.trendScore.toFixed(1)}/10</span>
                </div>
                 <div className="flex items-center gap-2">
                     <span className="font-semibold text-gray-300">Upvotes:</span>
                    <span className="text-green-400">{problem.upvotes.toLocaleString()}</span>
                </div>
            </div>

            <p className="text-gray-300 leading-relaxed text-lg mb-8">{problem.description}</p>
            
            {problem.sources && problem.sources.length > 0 && (
                 <div className="mb-10">
                    <h3 className="text-xl font-bold text-gray-300 mb-4 flex items-center gap-2">
                        <LinkIcon className="w-6 h-6" />
                        Sources
                    </h3>
                    <div className="flex flex-col gap-3">
                       {problem.sources.map((source, index) => (
                           <a 
                                key={index} 
                                href={source} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-base text-cyan-400 hover:text-cyan-300 hover:underline truncate transition-colors py-2 px-4 bg-gray-700/30 rounded-lg hover:bg-gray-700/50"
                           >
                               {source}
                           </a>
                       ))}
                    </div>
                </div>
            )}

            <div className="border-t border-gray-700/50 pt-10">
                <h2 className="text-2xl font-bold text-cyan-300 mb-7 flex items-center gap-3">
                    <LightBulbIcon className="w-7 h-7"/>
                    AI-Generated Solutions
                </h2>
                {isLoading ? (
                    <div className="space-y-5">
                       {[...Array(3)].map((_, i) => (
                           <div key={i} className="bg-gray-700/50 p-5 rounded-xl animate-pulse">
                               <div className="h-7 w-3/4 bg-gray-600/50 rounded mb-4"></div>
                               <div className="h-5 w-full bg-gray-600/50 rounded mb-3"></div>
                               <div className="h-5 w-5/6 bg-gray-600/50 rounded"></div>
                           </div>
                       ))}
                    </div>
                ) : (
                    <div className="space-y-5">
                        {solutions.map((solution, index) => (
                            <SolutionCard key={index} solution={solution} problem={problem} />
                        ))}
                         {solutions.length === 0 && <p className="text-gray-500 text-center py-10">No solutions generated yet.</p>}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProblemDetailView;