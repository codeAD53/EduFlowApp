import type { Request, Response } from "express";
import { asyncHandler } from "../middlewares/asyncHandler.ts";
import { generateQuiz } from "../services/quiz.service.ts";

export const generateQuizController = asyncHandler(
    async(req: Request, res: Response): Promise<void> => {
        const topicId = Number.parseInt(String(req.body.topicId), 10);
        const userId = req.user?.id;

        if (Number.isNaN(topicId)) {
            res.status(400).json({ success: false, message: "Invalid topic id" });
            return;
        }

        if (!userId) {
            res.status(401).json({ success: false, message: "Unauthorized" });
            return;
        }

        const quiz = await generateQuiz(topicId, userId);
        res.status(200).json({ success: true, data: quiz });
    }
);