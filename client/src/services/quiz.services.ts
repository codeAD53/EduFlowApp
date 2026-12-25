import api from './api'
import type { Quiz } from '../types'

export const generateQuiz = async (topicId: number): Promise<Quiz> => {
  const res = await api.post('/quiz/generate', { topicId })
  return res.data.data
}
