export interface QuizQuestion {
    question: string;
    options: string[];
    correctAnswer: number;
}

export interface AIQuizOutput{
    questions: QuizQuestion[];
}