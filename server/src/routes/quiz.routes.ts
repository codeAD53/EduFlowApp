import { Router } from "express";
import { body } from "express-validator";
import { protect } from "../middlewares/auth.middleware.ts";
import { validate } from "../middlewares/validate.middleware.ts";
import { generateQuizController } from "../controllers/quiz.controller.ts";

const router = Router();

const generateRules = [
    body("topicId")
        .isInt({min: 1}).withMessage("Topic Id must be valid number")
];

router.post('/generate',protect,generateRules,validate,generateQuizController);

export default router;