import { GeminiAnalysisResponse } from '@/types'

const GEMINI_API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent'

export async function analyzeAssignment(
  content: string,
  course: string,
  dueDate: string
): Promise<GeminiAnalysisResponse> {
  const prompt = `You are an academic workload estimator. Analyze this assignment and return ONLY valid JSON matching this schema exactly:

{
  "summary": "2-3 sentence plain English description",
  "time_estimate_hours": <number>,
  "subtasks": ["step 1", "step 2", ...],
  "difficulty": "easy" | "medium" | "hard"
}

Rules:
- time_estimate_hours must be realistic for an average college student
- subtasks should be actionable, ordered steps (max 8)
- Account for research, drafting, and revision time separately

Assignment content:
${content}

Course: ${course}
Due date: ${dueDate}`

  try {
    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],
      }),
    })

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.statusText}`)
    }

    const data = await response.json()
    const textContent = data.candidates[0].content.parts[0].text

    // Parse JSON from response
    const jsonMatch = textContent.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      throw new Error('Could not parse JSON from Gemini response')
    }

    const analysis = JSON.parse(jsonMatch[0]) as GeminiAnalysisResponse
    return analysis
  } catch (error) {
    console.error('Error analyzing assignment:', error)
    throw error
  }
}
