import { motion } from 'framer-motion';
import { CheckCircle2, X } from 'lucide-react';
import { useQuiz } from '../../hooks/useQuiz';
import type { Quiz } from '../../types';

interface QuizModalProps {
  quiz: Quiz | null;
  onClose: () => void;
}

const QuizModal = ({ quiz, onClose }: QuizModalProps) => {
  const {
    currentQuestion,
    answers,
    score,
    selectAnswer,
    nextQuestion,
    previousQuestion,
    calculateScore,
  } = useQuiz();

  const question = quiz?.questions[currentQuestion];

  if (!quiz) return null;

  if (score !== null) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md rounded-2xl border border-gray-800 bg-gray-950 p-6 text-white shadow-2xl"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Quiz Completed</h2>
            <button onClick={onClose} className="rounded-full p-2 text-gray-400 hover:bg-gray-800 hover:text-white">
              <X size={18} />
            </button>
          </div>
          <div className="mt-6 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-green-100">
            <p className="text-sm text-green-200">You scored</p>
            <p className="mt-1 text-3xl font-bold">{score} / {quiz.questions.length}</p>
          </div>
          <button
            onClick={onClose}
            className="mt-6 w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white transition hover:bg-indigo-700"
          >
            Close
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl rounded-2xl border border-gray-800 bg-gray-950 p-6 text-white shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-indigo-400">Topic Quiz</p>
            <h2 className="mt-1 text-xl font-semibold">Question {currentQuestion + 1} of {quiz.questions.length}</h2>
          </div>
          <button onClick={onClose} className="rounded-full p-2 text-gray-400 hover:bg-gray-800 hover:text-white">
            <X size={18} />
          </button>
        </div>

        <div className="mt-6 rounded-2xl border border-gray-800 bg-gray-900/70 p-5">
          <p className="text-lg font-medium text-white">{question?.question}</p>

          <div className="mt-5 space-y-3">
            {question?.options.map((option, index) => (
              <button
                key={option + index}
                onClick={() => selectAnswer(index)}
                className={`w-full rounded-xl border px-4 py-3 text-left transition ${answers[currentQuestion] === index
                  ? 'border-indigo-500 bg-indigo-500/10 text-white'
                  : 'border-gray-700 bg-gray-800/80 text-gray-200 hover:border-indigo-500/50 hover:bg-gray-800'}`}
              >
                <span className="flex items-center gap-3">
                  {answers[currentQuestion] === index && <CheckCircle2 size={16} className="text-indigo-400" />}
                  <span>{option}</span>
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={previousQuestion}
            disabled={currentQuestion === 0}
            className="rounded-xl border border-gray-700 px-4 py-2 text-sm text-gray-200 transition hover:border-gray-500 hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Previous
          </button>

          {currentQuestion === quiz.questions.length - 1 ? (
            <button
              onClick={() => calculateScore(quiz)}
              disabled={answers[currentQuestion] === undefined}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-400/60"
            >
              Submit Quiz
            </button>
          ) : (
            <button
              onClick={() => nextQuestion(quiz)}
              disabled={answers[currentQuestion] === undefined}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-400/60"
            >
              Next
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default QuizModal;
