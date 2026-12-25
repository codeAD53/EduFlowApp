import { Router } from "express";
import { register, login, googleAuthorization, googleCallback, githubAuthorization, githubCallback } from "../controllers/auth.controller.ts"; 
import { registerRules, loginRules,validate } from "../middlewares/validate.middleware.ts";
import { asyncHandler } from "../middlewares/asyncHandler.ts";

const router = Router();

router.post('/register',registerRules, validate, register);
router.post('/login',loginRules, validate, asyncHandler(login));
router.get('/google', googleAuthorization);
router.get('/google/callback', asyncHandler(googleCallback));
router.get('/github', githubAuthorization);
router.get('/github/callback', asyncHandler(githubCallback));

export default router