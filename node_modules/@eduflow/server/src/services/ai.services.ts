import { AppError } from "../middlewares/error.middleware.ts";
import type { RoadmapInput, AIRoadmapOutput, Resource } from "../types/roadmaps.types.ts";
import { GoogleGenAI, Type } from "@google/genai";
import { env } from "../config/env.ts";
import type { AIQuizOutput, QuizQuestion } from "../types/quiz.types.ts";
import { logger } from "../utils/logger.ts";

const RESOURCE_TYPES = ["video", "article", "documentation", "exercise"] as const;

const apiKey = env.GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey });

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;
const isNonEmptyString = (value: unknown): value is string => typeof value === "string" && value.trim().length > 0;
const isResourceType = (value: unknown): value is Resource["type"] => typeof value === "string" && RESOURCE_TYPES.includes(value as Resource["type"]);

const assertValidUrl = (url: string): void => {
    let parsed: URL;

    try {
        parsed = new URL(url);
    } catch {
        throw new Error(`Invalid resource URL: ${url}`);
    }

    if (! ["https:", "http:"].includes(parsed.protocol)) {
        throw new Error(`Unsupported resource URL protocol: ${url}`);
    }
};

const validateRoadmapOutput = (value: unknown): AIRoadmapOutput => {
    if (!isRecord(value) || !isNonEmptyString(value.title) || !Array.isArray(value.topics)) {
        throw new Error("AI response does not match roadmap shape");
    }

    if (value.topics.length < 1 || value.topics.length > 20) {
        throw new Error("AI response returned an invalid number of topics");
    }

    const topics = value.topics.map((topic, index) => {
        if (!isRecord(topic)) {
            throw new Error(`AI topic ${index + 1} is invalid`);
        }

        if (
            !isNonEmptyString(topic.title) ||
            !isNonEmptyString(topic.description) ||
            typeof topic.week_number !== "number" ||
            typeof topic.order_index !== "number" ||
            !Array.isArray(topic.resources)
        ) {
            throw new Error(`AI topic ${index + 1} is missing required fields`);
        }

        const resources = topic.resources.map((resource, resourceIndex) => {
            if (!isRecord(resource)) {
                throw new Error(`AI generated resource ${resourceIndex + 1} for topic ${index + 1} is invalid`);
            }

            if (
                !isNonEmptyString(resource.title) ||
                typeof resource.url !== "string" ||
                !isResourceType(resource.type) ||
                (resource.type !== "video" && !isNonEmptyString(resource.url))
            ) {
                throw new Error(`AI generated resource ${resourceIndex + 1} for topic ${index + 1} is missing required fields`);
            }

            if (resource.type === "video") {
                return {
                    title: resource.title.trim(),
                    url: "",
                    type: resource.type,
                };
            }

            assertValidUrl(resource.url);

            return {
                title: resource.title.trim(),
                url: resource.url.trim(),
                type: resource.type,
            };
        });

        if (resources.length < 2 || resources.length > 3) {
            throw new Error(`AI topic ${index + 1} returned an invalid number of resources`);
        }
        if (resources.filter(resource => resource.type === "video").length !== 1) {
            throw new Error(`AI topic ${index + 1} must include exactly one video resource`);
        }

        return {
            title: topic.title.trim(),
            description: topic.description.trim(),
            week_number: topic.week_number,
            order_index: topic.order_index,
            resources,
        };
    });

    return {
        title: value.title.trim(),
        topics,
    };
};

const validateQuizOutput = (value: unknown): AIQuizOutput => {
    if (!isRecord(value) || !Array.isArray(value.questions)) {
        throw new Error("AI response does not match quiz shape");
    }

    if (value.questions.length !== 5) {
        throw new Error("AI must return exactly 5 questions");
    }

    const questions: QuizQuestion[] = value.questions.map((question, index) => {
        if (!isRecord(question)) {
            throw new Error(`Question ${index + 1} is invalid`);
        }

        if (!isNonEmptyString(question.question) || !Array.isArray(question.options) || typeof question.correctAnswer !== "number") {
            throw new Error(`Question ${index + 1} is missing required fields`);
        }

        if (question.options.length !== 4) {
            throw new Error(`Question ${index + 1} must contain exactly 4 options`);
        }

        const options = question.options.map((option, optionIndex) => {
            if (!isNonEmptyString(option)) {
                throw new Error(`Option ${optionIndex + 1} in question ${index + 1} is invalid`);
            }
            return option.trim();
        });

        if (question.correctAnswer < 0 || question.correctAnswer > 3) {
            throw new Error(`Question ${index + 1} has invalid correctAnswer index`);
        }

        return {
            question: question.question.trim(),
            options,
            correctAnswer: question.correctAnswer,
        };
    });

    return { questions };
};

export const generateRoadmapFromAI = async (input: RoadmapInput): Promise<AIRoadmapOutput> => {
    const { title, goal, level, duration } = input;

    const prompt = `
    You are an expert learning path creator. Generate a structured learning roadmap.

    Topic: ${JSON.stringify(title)}
    Goal: ${JSON.stringify(goal)}
    Level: ${JSON.stringify(level)}
    Duration: ${JSON.stringify(duration)}

    Rules:
    - Generate 8-15 topics depending on duration.
    - Each topic should have 2-3 resources, including exactly one video resource.
    - For video resources, do not provide or invent a video URL or playlist URL. Set url to an empty string.
    - For video resources, suggest well-known YouTube channels that are plausibly relevant to the topic, and mention what the user should look for on that channel. Example: "Code with Harry — MERN stack tutorials" or "freeCodeCamp — DSA course".
    - Prefer established, popular channels that you know exist, but do not claim a specific video or playlist exists if you cannot verify it.
    - Do not name or invent specific video titles or links. These are channel recommendations for the user to find independently on YouTube.
    - Treat channel names and existence as AI suggestions, not verified facts.
    - Non-video resources must have real, valid URLs.
    - Topics must be in logical learning order.
    - week_number groups topics by week.
    - order_index is the position within the week.
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        title: { type: Type.STRING },
                        topics: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    title: { type: Type.STRING },
                                    description: { type: Type.STRING },
                                    week_number: { type: Type.INTEGER },
                                    order_index: { type: Type.INTEGER },
                                    resources: {
                                        type: Type.ARRAY,
                                        items: {
                                            type: Type.OBJECT,
                                            properties: {
                                                title: { type: Type.STRING },
                                                url: { type: Type.STRING },
                                                type: {
                                                    type: Type.STRING,
                                                    description: "Must be one of: video, article, documentation, exercise",
                                                },
                                            },
                                            required: ["title", "url", "type"],
                                        },
                                    },
                                },
                                required: ["title", "description", "week_number", "order_index", "resources"],
                            },
                        },
                    },
                    required: ["title", "topics"],
                },
            },
        });

        const content = response.text;
        if (!content) {
            throw new Error("Unexpected AI response type");
        }

        return validateRoadmapOutput(JSON.parse(content));
    } catch (err) {
        console.error("AI_SERVICE_ERROR", err);
        const aiError = new AppError("Failed to generate roadmap. Please try again.", 502);
        (aiError as Error & { cause?: unknown }).cause = err;
        throw aiError;
    }
};

export const generateQuizFromAI = async (title: string, description: string): Promise<AIQuizOutput> => {
    const prompt = `Generate exactly 5 multiple choice questions.

    Topic: ${JSON.stringify(title)}
    Description: ${JSON.stringify(description)}

    Rules:
    - Generate exactly 5 questions.
    - Each question must have 4 options.
    - Only one correct answer.
    - Questions should match the quiz.
    - Difficulty should be beginner to intermediate.
    - Return ONLY valid JSON.
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        questions: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    question: { type: Type.STRING },
                                    options: {
                                        type: Type.ARRAY,
                                        items: { type: Type.STRING },
                                    },
                                    correctAnswer: { type: Type.INTEGER },
                                },
                                required: ["question", "options", "correctAnswer"],
                            },
                        },
                    },
                    required: ["questions"],
                },
            },
        });

        const content = response.text;
        if (!content) {
            throw new Error("Unexpected AI response type");
        }

        return validateQuizOutput(JSON.parse(content));
    } catch (err) {
        logger.error({ error: err }, "AI_QUIZ_GENERATION_ERROR");
        const aiError = new AppError("Failed to generate quiz. Please try again.", 502);
        (aiError as Error & { cause?: unknown }).cause = err;
        throw aiError;
    }
};