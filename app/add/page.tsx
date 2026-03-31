'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { analyzeAssignment } from '@/lib/gemini'
import * as pdfjsLib from 'pdfjs-dist'

pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`

export default function AddAssignment() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [course, setCourse] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [content, setContent] = useState('')
  const [inputMethod, setInputMethod] = useState<'pdf' | 'paste'>('paste')

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      const pdf = await pdfjsLib.getDocument(await file.arrayBuffer()).promise
      let text = ''

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i)
        const textContent = await page.getTextContent()
        text += textContent.items.map((item: any) => item.str).join(' ')
      }

      setContent(text)
      setError('')
    } catch (err) {
      setError('Failed to extract text from PDF. Please try pasting the text instead.')
      console.error(err)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      if (!content.trim()) {
        setError('Please provide assignment content')
        return
      }
      if (!course.trim()) {
        setError('Please enter a course name')
        return
      }
      if (!dueDate) {
        setError('Please select a due date')
        return
      }

      // Analyze with Gemini
      const analysis = await analyzeAssignment(content, course, dueDate)

      // Calculate suggested start date
      const due = new Date(dueDate)
      const bufferDays =
        analysis.time_estimate_hours <= 2
          ? 1
          : analysis.time_estimate_hours <= 5
          ? 3
          : analysis.time_estimate_hours <= 10
          ? 5
          : 8

      let suggestedStart = new Date(due)
      suggestedStart.setDate(suggestedStart.getDate() - bufferDays)

      // Don't suggest weekend starts
      const dayOfWeek = suggestedStart.getDay()
      if (dayOfWeek === 0) suggestedStart.setDate(suggestedStart.getDate() - 2)
      if (dayOfWeek === 6) suggestedStart.setDate(suggestedStart.getDate() - 1)

      // Don't suggest past dates
      if (suggestedStart < new Date()) suggestedStart = new Date()

      // Get or create user (simple approach - use UUID)
      const userId = typeof window !== 'undefined'
        ? localStorage.getItem('userId') || crypto.randomUUID()
        : crypto.randomUUID()

      if (typeof window !== 'undefined') {
        localStorage.setItem('userId', userId)
      }

      // Save to Supabase
      const { error: dbError } = await supabase.from('assignments').insert([
        {
          user_id: userId,
          title: analysis.summary.split('.')[0].slice(0, 100),
          course,
          raw_content: content.slice(0, 5000),
          due_date: due.toISOString(),
          suggested_start_date: suggestedStart.toISOString(),
          time_estimate_hours: analysis.time_estimate_hours,
          summary: analysis.summary,
          subtasks: analysis.subtasks,
          difficulty: analysis.difficulty,
          status: 'pending',
        },
      ])

      if (dbError) throw dbError

      router.push('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Add Assignment</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Course Name
          </label>
          <input
            type="text"
            value={course}
            onChange={(e) => setCourse(e.target.value)}
            placeholder="e.g., CS 101"
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Due Date
          </label>
          <input
            type="datetime-local"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-4">
            Assignment Content
          </label>
          <div className="flex gap-4 mb-4">
            <button
              type="button"
              onClick={() => setInputMethod('paste')}
              className={`px-4 py-2 rounded font-medium ${
                inputMethod === 'paste'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Paste Text
            </button>
            <button
              type="button"
              onClick={() => setInputMethod('pdf')}
              className={`px-4 py-2 rounded font-medium ${
                inputMethod === 'pdf'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Upload PDF
            </button>
          </div>

          {inputMethod === 'paste' ? (
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Paste your assignment details here..."
              rows={8}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
            />
          ) : (
            <input
              type="file"
              accept=".pdf"
              onChange={handlePdfUpload}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
            />
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white font-medium py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {loading ? 'Analyzing...' : 'Add Assignment'}
        </button>
      </form>
    </div>
  )
}
