import pool from "../db/index.ts";
import { AppError } from "../middlewares/error.middleware.ts";
import type { AIQuizOutput } from "../types/quiz.types.ts";
import { generateQuizFromAI } from "./ai.services.ts";

export const generateQuiz = async (topicId:number, userId:number):Promise<AIQuizOutput> => {
    const result = await pool.query(
        `SELECT t.topic_id, t.title, t.description FROM topics T JOIN roadmaps r ON r.roadmap_id=t.roadmap_id WHERE t.topic_id=$1 AND r.user_id=$2 `,[topicId, userId]
    );

    if(result.rows.length === 0){
        throw new AppError("Topic not found",404);
    }
    const topic = result.rows[0];

    return generateQuizFromAI(
        topic.title,
        topic.description ?? ""
    );
};

