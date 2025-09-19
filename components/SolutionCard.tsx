import React, { useState, useEffect } from 'react';
import type { Problem, Solution } from '../types';
import { KeyIcon, ClipboardIcon, DownloadIcon, ArrowsPointingOutIcon } from './icons/AllIcons';
import { marked } from 'marked';
import DOMPurify from 'dompurify';

// Configure marked to use GitHub Flavored Markdown
marked.setOptions({
  gfm: true,
  breaks: true
});

interface SolutionCardProps {
    solution: Solution;
    problem: Problem;
}

// GitHub Flavored Markdown renderer component
const MarkdownRenderer: React.FC<{ content: string }> = ({ content }) => {
    const [cleanHtml, setCleanHtml] = useState<string>('');

    useEffect(() => {
        const processMarkdown = async () => {
            try {
                // Parse the markdown into HTML
                const dirtyHtml = await marked.parse(content, { async: true });
                
                // Sanitize the HTML to prevent XSS attacks
                const sanitizedHtml = DOMPurify.sanitize(dirtyHtml as string);
                
                setCleanHtml(sanitizedHtml);
            } catch (error) {
                console.error('Error parsing markdown:', error);
                setCleanHtml('Error rendering markdown content');
            }
        };

        processMarkdown();
    }, [content]);

    return (
        <div 
            className="markdown-body text-gray-200"
            dangerouslySetInnerHTML={{ __html: cleanHtml }}
        />
    );
};

// Helper function to convert JSON to XML
const jsonToXml = (obj: any, rootName = 'root'): string => {
    const xmlEscape = (text: string): string => {
        return text.replace(/[<>&'"]/g, (c) => {
            switch (c) {
                case '<': return '&lt;';
                case '>': return '&gt;';
                case '&': return '&amp;';
                case '\'': return '&apos;';
                case '"': return '&quot;';
                default: return c;
            }
        });
    };

    const toXml = (value: any, name: string, indent = ''): string => {
        if (value === null || value === undefined) {
            return `${indent}<${name}/>`;
        }
        
        if (typeof value === 'object' && !Array.isArray(value)) {
            const children = Object.entries(value)
                .map(([key, val]) => toXml(val, key, indent + '  '))
                .join('\n');
            return `${indent}<${name}>\n${children}\n${indent}</${name}>`;
        }
        
        if (Array.isArray(value)) {
            const children = value
                .map(item => toXml(item, name.slice(0, -1), indent + '  '))
                .join('\n');
            return children ? `${indent}<${name}>\n${children}\n${indent}</${name}>` : `${indent}<${name}/>`;
        }
        
        return `${indent}<${name}>${xmlEscape(String(value))}</${name}>`;
    };

    return `<?xml version="1.0" encoding="UTF-8"?>\n${toXml(obj, rootName)}`;
};

const SolutionCard: React.FC<SolutionCardProps> = ({ solution, problem }) => {
    const { title, description, effectivenessScore, noCodePrompt, noCodePromptJson } = solution;
    const [isPromptVisible, setIsPromptVisible] = useState(false);
    const [activePrompt, setActivePrompt] = useState<'formatted' | 'markdown' | 'xml'>('formatted');
    const [copied, setCopied] = useState(false);
    const [isPopupOpen, setIsPopupOpen] = useState(false);

    const getScoreColor = (score: number) => {
        if (score > 75) return 'bg-green-500';
        if (score > 40) return 'bg-yellow-500';
        return 'bg-red-500';
    };

    const handleCopy = () => {
        let textToCopy = '';
        if (activePrompt === 'formatted' || activePrompt === 'markdown') {
            textToCopy = noCodePrompt;
        } else {
            textToCopy = jsonToXml(noCodePromptJson, 'prompt');
        }

        if (textToCopy) {
            navigator.clipboard.writeText(textToCopy);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const handleDownload = () => {
        const fileName = `${problem.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_solution.md`;
        
        const xmlContent = jsonToXml(noCodePromptJson, 'prompt');
        
        const markdownContent = `
# Problem: ${problem.title}

**Category:** ${problem.category} | **Sentiment:** ${problem.sentiment} (${problem.sentimentScore.toFixed(2)}) | **Trend:** ${problem.trendScore.toFixed(1)}/10 | **Upvotes:** ${problem.upvotes.toLocaleString()}
${problem.locationName ? `**Location:** ${problem.locationName}\n` : ''}
## Description
${problem.description}

${problem.sources && problem.sources.length > 0 ? `
## Sources
${problem.sources.map(s => `- [${s}](${s})`).join('\n')}
` : ''}

---

# Solution: ${title}

**Effectiveness Score:** ${effectivenessScore}/100

## Description
${description}

## Pro Builder Prompt (Formatted)
${noCodePrompt}

## Pro Builder Prompt (XML)
\`\`\`xml
${xmlContent}
\`\`\`
      `.trim();

      const blob = new Blob([markdownContent], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    };

    const togglePopup = () => {
        setIsPopupOpen(!isPopupOpen);
    };

    return (
        <>
            <div className="bg-gray-700/40 p-6 rounded-2xl border border-gray-700/60 hover:border-gray-600 transition-all duration-300 card-hover shadow-lg">
                <div className="flex justify-between items-start gap-5">
                    <div className="flex-1">
                        <h4 className="text-xl font-bold text-gray-100">{title}</h4>
                        <p className="text-gray-300 mt-3 text-lg">{description}</p>
                    </div>
                    <div className="flex-shrink-0 flex flex-col items-center">
                        <span className="text-xs text-gray-400 mb-2">Effectiveness</span>
                        <div className="relative w-20 h-20">
                            <svg className="w-full h-full" viewBox="0 0 36 36">
                                <path
                                    d="M18 2.0845
                                    a 15.9155 15.9155 0 0 1 0 31.831
                                    a 15.9155 15.9155 0 0 1 0 -31.831"
                                    className="text-gray-600/50"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="3"
                                />
                                <path
                                    d="M18 2.0845
                                    a 15.9155 15.9155 0 0 1 0 31.831
                                    a 15.9155 15.9155 0 0 1 0 -31.831"
                                    className={getScoreColor(effectivenessScore).replace('bg-', 'text-')}
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="3"
                                    strokeDasharray={`${effectivenessScore}, 100`}
                                    strokeLinecap="round"
                                    transform="rotate(-90 18 18)"
                                />
                            </svg>
                            <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-xl font-bold text-white">
                                {effectivenessScore}
                            </span>
                        </div>
                    </div>
                </div>
                
                <div className="mt-6 pt-6 border-t border-gray-600/50">
                    <button 
                        onClick={() => setIsPromptVisible(!isPromptVisible)}
                        className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-yellow-500/20 to-amber-500/20 hover:from-yellow-500/30 hover:to-amber-500/30 text-yellow-300 font-semibold py-3 px-5 rounded-xl transition-all duration-300 btn-hover border border-yellow-500/30">
                        <KeyIcon className="w-6 h-6"/>
                        <span>{isPromptVisible ? 'Hide Pro Builder Prompt' : 'View Pro Builder Prompt'}</span>
                    </button>

                    {isPromptVisible && (
                        <div className="mt-5 fade-in relative">
                            <div className="flex justify-between items-center mb-3">
                                <div className="flex border border-gray-600 rounded-xl p-1 bg-gray-900/50">
                                    <button 
                                        onClick={() => setActivePrompt('formatted')}
                                        className={`px-4 py-2 text-sm rounded-lg transition-colors duration-200 ${activePrompt === 'formatted' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:bg-gray-800'}`}>
                                        Formatted
                                    </button>
                                    <button 
                                        onClick={() => setActivePrompt('markdown')}
                                        className={`px-4 py-2 text-sm rounded-lg transition-colors duration-200 ${activePrompt === 'markdown' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:bg-gray-800'}`}>
                                        Markdown
                                    </button>
                                    <button 
                                        onClick={() => setActivePrompt('xml')}
                                        className={`px-4 py-2 text-sm rounded-lg transition-colors duration-200 ${activePrompt === 'xml' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:bg-gray-800'}`}>
                                        XML
                                    </button>
                                </div>
                                <div className="flex items-center gap-3">
                                    <button onClick={handleCopy} className="flex items-center gap-2 text-sm bg-gray-600/50 hover:bg-gray-600 px-3 py-2 rounded-lg text-gray-300 hover:text-white transition-all duration-200">
                                        <ClipboardIcon className="w-5 h-5"/>
                                        {copied ? 'Copied!' : 'Copy'}
                                    </button>
                                    <button onClick={handleDownload} className="flex items-center gap-2 text-sm bg-gray-600/50 hover:bg-gray-600 px-3 py-2 rounded-lg text-gray-300 hover:text-white transition-all duration-200">
                                        <DownloadIcon className="w-5 h-5"/>
                                        Download
                                    </button>
                                </div>
                            </div>
                            <div className="relative">
                                <>
                                {activePrompt === 'formatted' && (
                                    <pre className="bg-gray-900/70 p-5 rounded-xl text-base text-gray-200 whitespace-pre-wrap font-mono max-h-60 overflow-y-auto">
                                        <code>
                                            {noCodePrompt}
                                        </code>
                                    </pre>
                                )}
                                {activePrompt === 'markdown' && (
                                    <div className="bg-gray-900/70 p-5 rounded-xl text-base text-gray-200 max-h-60 overflow-y-auto">
                                        <MarkdownRenderer content={noCodePrompt} />
                                    </div>
                                )}
                                {activePrompt === 'xml' && (
                                    <pre className="bg-gray-900/70 p-5 rounded-xl text-base text-gray-200 whitespace-pre-wrap font-mono max-h-60 overflow-y-auto">
                                        <code>
                                            {jsonToXml(noCodePromptJson, 'prompt')}
                                        </code>
                                    </pre>
                                )}
                                </>
                                <button 
                                    onClick={togglePopup}
                                    className="absolute bottom-3 right-3 flex items-center gap-2 text-sm bg-cyan-600/50 hover:bg-cyan-600 px-3 py-2 rounded-lg text-gray-300 hover:text-white transition-all duration-200"
                                    title="Expand to full screen"
                                >
                                    <ArrowsPointingOutIcon className="w-5 h-5"/>
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Popup Modal */}
            {isPopupOpen && (
                <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
                    <div className="bg-gray-800 rounded-2xl border border-gray-700 w-full max-w-4xl max-h-[90vh] flex flex-col">
                        <div className="flex justify-between items-center p-4 border-b border-gray-700">
                            <h3 className="text-lg font-bold text-white">Pro Builder Prompt</h3>
                            <button 
                                onClick={togglePopup}
                                className="text-gray-400 hover:text-white bg-gray-700/50 rounded-full p-2 transition-colors"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <div className="flex-1 overflow-hidden flex flex-col">
                            <div className="p-4 border-b border-gray-700">
                                <div className="flex border border-gray-600 rounded-xl p-1 bg-gray-900/50 w-fit">
                                    <button 
                                        onClick={() => setActivePrompt('formatted')}
                                        className={`px-4 py-2 text-sm rounded-lg transition-colors duration-200 ${activePrompt === 'formatted' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:bg-gray-800'}`}>
                                        Formatted
                                    </button>
                                    <button 
                                        onClick={() => setActivePrompt('markdown')}
                                        className={`px-4 py-2 text-sm rounded-lg transition-colors duration-200 ${activePrompt === 'markdown' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:bg-gray-800'}`}>
                                        Markdown
                                    </button>
                                    <button 
                                        onClick={() => setActivePrompt('xml')}
                                        className={`px-4 py-2 text-sm rounded-lg transition-colors duration-200 ${activePrompt === 'xml' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:bg-gray-800'}`}>
                                        XML
                                    </button>
                                </div>
                            </div>
                            <div className="flex-1 overflow-y-auto p-4">
                                <>
                                {activePrompt === 'formatted' && (
                                    <pre className="bg-gray-900/70 p-5 rounded-xl text-base text-gray-200 whitespace-pre-wrap font-mono h-full">
                                        <code>
                                            {noCodePrompt}
                                        </code>
                                    </pre>
                                )}
                                {activePrompt === 'markdown' && (
                                    <div className="bg-gray-900/70 p-5 rounded-xl text-base text-gray-200 h-full">
                                        <MarkdownRenderer content={noCodePrompt} />
                                    </div>
                                )}
                                {activePrompt === 'xml' && (
                                    <pre className="bg-gray-900/70 p-5 rounded-xl text-base text-gray-200 whitespace-pre-wrap font-mono h-full">
                                        <code>
                                            {jsonToXml(noCodePromptJson, 'prompt')}
                                        </code>
                                    </pre>
                                )}
                                </>
                            </div>
                            <div className="p-4 border-t border-gray-700 flex justify-end gap-3">
                                <button 
                                    onClick={handleCopy}
                                    className="flex items-center gap-2 bg-gray-600/50 hover:bg-gray-600 px-4 py-2 rounded-lg text-gray-300 hover:text-white transition-all duration-200"
                                >
                                    <ClipboardIcon className="w-5 h-5"/>
                                    {copied ? 'Copied!' : 'Copy'}
                                </button>
                                <button 
                                    onClick={handleDownload}
                                    className="flex items-center gap-2 bg-cyan-600/50 hover:bg-cyan-600 px-4 py-2 rounded-lg text-gray-300 hover:text-white transition-all duration-200"
                                >
                                    <DownloadIcon className="w-5 h-5"/>
                                    Download
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default SolutionCard;