import { GoogleGenAI } from "@google/genai";
import type { Problem, Solution, Sentiment } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

// Updated categories to focus on tech-related problems and easily shippable solutions
const ALLOWED_CATEGORIES = [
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

const getSentiment = (score: number): Sentiment => {
    if (score > 0.3) return 'Positive' as Sentiment.Positive;
    if (score < -0.3) return 'Negative' as Sentiment.Negative;
    return 'Neutral' as Sentiment.Neutral;
};

const parseAndCleanJson = (jsonText: string): any[] => {
    const cleanedJson = jsonText.replace(/^```json\n?/, '').replace(/```$/, '');
    return JSON.parse(cleanedJson) as any[];
};

const transformProblemData = (problemsData: any[]): Problem[] => {
    return problemsData.map((p, index) => {
        const sentimentScore = Math.random() * 2 - 1; // Random score between -1.0 and 1.0
        return {
            id: `problem-${Date.now()}-${index}`,
            title: p.title,
            description: p.description,
            category: p.category,
            sentimentScore: sentimentScore,
            sentiment: getSentiment(sentimentScore),
            trendScore: Math.random() * 9 + 1, // Random score between 1 and 10
            upvotes: Math.floor(Math.random() * 2500),
            sources: p.sources || [],
            locationName: p.locationName,
            latitude: p.latitude,
            longitude: p.longitude,
        };
    });
};

export const fetchProblems = async (locationQuery?: string): Promise<Problem[]> => {
    try {
        const locationPrompt = locationQuery 
            ? `in or related to ${locationQuery}`
            : 'across different regions globally';

        const prompt = `
        Act as a market research analyst. Use Google Search to find real-world problems that are:
        1. Tech-related or can be solved with technology
        2. Suitable for small businesses or entrepreneurs with limited budgets
        3. Problems where solutions can be built with minimal coding (vibe-coded/no-code)
        4. Issues where AI integration would provide significant value
        5. Problems that can be solved with easily shippable MVPs

        Examples of good problem areas:
        - Local businesses without websites or online presence
        - Small businesses struggling with customer engagement
        - Entrepreneurs needing AI-powered tools
        - Businesses that could benefit from automation
        - Problems where existing solutions are too expensive or complex

        Scour forums (like Reddit, Hacker News), social media, and YouTube comments. Identify 7 pressing problems that fit these criteria ${locationPrompt}.
        For each problem, provide:
        - A concise title.
        - A one-paragraph description.
        - A relevant category from the allowed list.
        - At least two source URLs where this problem is being discussed.
        - An approximate real-world city/country where this problem is prominent ('locationName').
        - The latitude and longitude for that location.

        The "category" for each problem MUST be one of the following strings: ${ALLOWED_CATEGORIES.map(c => `'${c}'`).join(', ')}.
        Return your findings STRICTLY as a JSON array of objects. Each object must have keys: "title", "description", "category", "sources", "locationName", "latitude", and "longitude".
        Do not output any text before or after the JSON array.
        `;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                tools: [{googleSearch: {}}],
            },
        });
        
        const problemsData = parseAndCleanJson(response.text.trim());
        return transformProblemData(problemsData);
    } catch (error) {
        console.error("Error fetching problems from Gemini API:", error);
        return [];
    }
};


export const generateSolutions = async (problem: Problem): Promise<Solution[]> => {
    try {
        const prompt = `
        Given the problem: "${problem.title} - ${problem.description}". 
        Generate 3 innovative solutions that:
        1. Can be built with minimal coding (vibe-coded/no-code approach)
        2. Are budget-friendly for small businesses or entrepreneurs
        3. Can be shipped as an MVP quickly
        4. Leverage AI where appropriate
        5. Focus on practical implementation over theoretical concepts

        For each solution, create a comprehensive business-ready plan that includes:

        1. Target User Persona and Main Pain Point:
           - Describe a specific user persona (name, role, industry)
           - Detail their core pain point with a real-world scenario
           - Explain why existing solutions aren't meeting their needs

        2. Core Features for MVP:
           - List the absolute minimum features needed to solve the core problem
           - Describe actual user flows, not just technical features
           - Prioritize features with clear value propositions
           - Include AI/automation components where relevant

        3. Unique Value Proposition vs Competitors:
           - Identify key differentiators from existing solutions
           - Explain what makes this approach special or better
           - Focus on specific, measurable advantages

        4. Monetization Plan:
           - Propose a clear monetization strategy (subscription, freemium, one-time purchase, etc.)
           - Include pricing tiers if applicable
           - Justify the pricing model based on user value

        5. Go-to-Market Strategy:
           - Define specific channels to reach early adopters
           - Identify potential partnerships or distribution methods
           - Outline a launch plan for the first 100 users

        6. Success Metrics (KPIs):
           - Define key performance indicators for launch and growth
           - Include both user engagement and business metrics
           - Set measurable targets for 30/60/90 days

        7. Roadmap:
           - MVP: Core features to launch with
           - v1.0: Additional features for first major release
           - Scale: Long-term vision and expansion opportunities

        8. One-Page Pitch:
           - Create a concise elevator pitch (2-3 sentences)
           - Summarize the problem, solution, and value proposition
           - Include a compelling call-to-action

        Return your findings STRICTLY as a JSON array of objects. Each object must have the following keys:
        - "title": A concise title for the proposed solution.
        - "description": A detailed description of how generative AI, machine learning, or automation could solve the problem.
        - "effectivenessScore": A predicted effectiveness score from 1 to 100 for this solution.
        - "noCodePrompt": A detailed, actionable prompt for an AI no-code builder to create an MVP, formatted in markdown. Use headings (e.g., ## Core Features), bold text (e.g., **User Profile**), and bulleted lists (e.g., - item) to outline core features, data requirements, and AI model interactions. Include all the business elements listed above with examples/templates.
        - "noCodePromptJson": A JSON object representation of the no-code builder prompt. This JSON object must have keys like "appName", "coreFeatures" (an array of feature description strings), "dataRequirements" (an array of data point strings), "aiModelInteractions" (an array of interaction description strings), "userPersona", "valueProposition", "monetization", "goToMarket", "successMetrics", "roadmap", and "onePagePitch".
        
        Do not output any text before or after the JSON array.
        `;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });

        const jsonText = response.text.trim();
        const cleanedJson = jsonText.replace(/^```json\n?/, '').replace(/```$/, '');
        return JSON.parse(cleanedJson) as Solution[];
    } catch (error) {
        console.error("Error generating solutions from Gemini API:", error);
        return [];
    }
};