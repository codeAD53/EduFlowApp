import { useState } from "react"
import type { Quiz } from "../types";

export const useQuiz = () => {
    const [currentQuestion,setCurrentQuestion] = useState(0);
    const [answers, setAnswers] = useState<number[]>([]); //stores selected option index for each question
    const [score, setScore] = useState<number | null>(null);

    const resetQuiz = () =>{
        setCurrentQuestion(0);
        setAnswers([]);
        setScore(null);
    };

    const selectAnswer = (optionIndex:number) => {

        const updatedAnswers = [...answers];
        updatedAnswers[currentQuestion] = optionIndex;
        setAnswers(updatedAnswers);

    };
    const nextQuestion = (quiz: Quiz | null) => {
        if(quiz && currentQuestion < quiz.questions.length - 1){
            setCurrentQuestion((prev)=>prev+1);
        }
    };

    const previousQuestion = () => {
        if(currentQuestion > 0){
            setCurrentQuestion((prev)=>prev-1);
        }
    };

    const calculateScore = (quiz: Quiz | null) => {
        if(!quiz) return;
        let total = 0;
        quiz.questions.forEach((question, index)=>{
            if(answers[index] === question.correctAnswer){
                total++;
            }
        });
        setScore(total);
    };
    return {
        currentQuestion,answers,score,
        selectAnswer,nextQuestion,previousQuestion,
        calculateScore, resetQuiz
    };
};