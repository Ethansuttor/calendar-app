'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Assignment } from '@/types'
import { formatDistanceToNow, format } from 'date-fns'

export default function Dashboard() {
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [loading, setLoading] = useState(true)
  const [userId, setUserId] = useState<string | null>(null)

  useEffect(() => {
    const storedUserId = typeof window !== 'undefined'
      ? localStorage.getItem('userId')
      : null
    setUserId(storedUserId || null)
  }, [])

  useEffect(() => {
    if (!userId) return

    const fetchAssignments = async () => {
      try {
        const { data, error } = await supabase
          .from('assignments')
          .select('*')
          .eq('user_id', userId)
          .order('due_date', { ascending: true })

        if (error) throw error
        setAssignments(data || [])
      } catch (error) {
        console.error('Error fetching assignments:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchAssignments()
  }, [userId])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'complete':
        return 'bg-green-100 text-green-800'
      case 'in_progress':
        return 'bg-blue-100 text-blue-800'
      default:
        return 'bg-yellow-100 text-yellow-800'
    }
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'text-green-600'
      case 'medium':
        return 'text-yellow-600'
      case 'hard':
        return 'text-red-600'
      default:
        return 'text-gray-600'
    }
  }

  if (loading) {
    return <div className="text-center text-gray-600">Loading assignments...</div>
  }

  if (!userId) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 mb-4">Get started by adding your first assignment</p>
        <a href="/add" className="text-blue-600 hover:text-blue-700 font-medium">
          Add Assignment →
        </a>
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-2">My Assignments</h1>
      <p className="text-gray-600 mb-8">
        {assignments.length} assignment{assignments.length !== 1 ? 's' : ''}
      </p>

      {assignments.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <p className="text-gray-600 mb-4">No assignments yet</p>
          <a href="/add" className="text-blue-600 hover:text-blue-700 font-medium">
            Add your first assignment →
          </a>
        </div>
      ) : (
        <div className="space-y-4">
          {assignments.map((assignment) => (
            <div
              key={assignment.id}
              className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">
                    {assignment.title}
                  </h3>
                  <p className="text-sm text-gray-600">{assignment.course}</p>
                </div>
                <div className="flex gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(assignment.status)}`}>
                    {assignment.status.replace('_', ' ')}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getDifficultyColor(assignment.difficulty)} border-current bg-opacity-10`}>
                    {assignment.difficulty}
                  </span>
                </div>
              </div>

              <p className="text-gray-700 text-sm mb-4 line-clamp-2">
                {assignment.summary}
              </p>

              <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                <div>
                  <p className="text-gray-600">Time Estimate</p>
                  <p className="font-medium text-gray-900">
                    {assignment.time_estimate_hours}h
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">Due Date</p>
                  <p className="font-medium text-gray-900">
                    {format(new Date(assignment.due_date), 'MMM dd, h:mm a')}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">Suggested Start</p>
                  <p className="font-medium text-gray-900">
                    {formatDistanceToNow(new Date(assignment.suggested_start_date), { addSuffix: true })}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">Subtasks</p>
                  <p className="font-medium text-gray-900">
                    {assignment.subtasks.length}
                  </p>
                </div>
              </div>

              <a
                href={`/assignment/${assignment.id}`}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                View Details →
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
