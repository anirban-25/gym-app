'use client'
import { useEffect, useState } from 'react'
import { db, auth } from '@/firebase/clientApp'
import { collection, addDoc, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore'
import { Plus, Trash2, Edit2, Dumbbell, Clock, Target, Save, X, Copy } from 'lucide-react'

interface Exercise {
  id: string
  name: string
  targetReps?: string
  restTime?: string
  notes?: string
}

interface Routine {
  id: string
  name: string
  description?: string
  exercises: Exercise[]
  createdAt: Date
  lastUsed?: Date
  color?: string
}

const routineColors = [
  'bg-gradient-to-br from-emerald-500 to-teal-600',
  'bg-gradient-to-br from-blue-500 to-indigo-600', 
  'bg-gradient-to-br from-purple-500 to-pink-600',
  'bg-gradient-to-br from-orange-500 to-red-600',
  'bg-gradient-to-br from-cyan-500 to-blue-600',
  'bg-gradient-to-br from-violet-500 to-purple-600'
]

export default function RoutinesPage() {
  const [routineName, setRoutineName] = useState('')
  const [routineDescription, setRoutineDescription] = useState('')
  const [exerciseName, setExerciseName] = useState('')
  const [routines, setRoutines] = useState<Routine[]>([])
  const [editingRoutine, setEditingRoutine] = useState<string | null>(null)
  const [editingExercise, setEditingExercise] = useState<{routineId: string, exerciseId: string} | null>(null)
  const [newExercise, setNewExercise] = useState<Partial<Exercise>>({})
  const [showCreateForm, setShowCreateForm] = useState(false)

  async function fetchRoutines() {
    if (!auth.currentUser) return
    const q = collection(db, 'users', auth.currentUser.uid, 'routines')
    const snap = await getDocs(q)
    const routinesData = snap.docs.map(d => ({ id: d.id, ...d.data() })) as Routine[]
    setRoutines(routinesData)
  }

  useEffect(() => { fetchRoutines() }, [])

  async function createRoutine() {
    if (!auth.currentUser || !routineName.trim()) return
    
    const colorIndex = routines.length % routineColors.length
    const routine = {
      name: routineName.trim(),
      description: routineDescription.trim() || null,
      exercises: [],
      color: routineColors[colorIndex],
      createdAt: new Date()
    }
    
    await addDoc(collection(db, 'users', auth.currentUser.uid, 'routines'), routine)
    setRoutineName('')
    setRoutineDescription('')
    setShowCreateForm(false)
    fetchRoutines()
  }

  async function addExercise(routineId: string) {
    if (!exerciseName.trim()) return
    
    const routine = routines.find(r => r.id === routineId)
    if (!routine) return

    const exercise: Exercise = {
      id: crypto.randomUUID(),
      name: exerciseName.trim(),
      targetReps: newExercise.targetReps || '',
      restTime: newExercise.restTime || '',
      notes: newExercise.notes || ''
    }

    const updated = {
      exercises: [...(routine.exercises || []), exercise]
    }
    
    await updateDoc(doc(db, 'users', auth.currentUser!.uid, 'routines', routineId), updated)
    setExerciseName('')
    setNewExercise({})
    fetchRoutines()
  }

  async function updateExercise(routineId: string, exerciseId: string, updatedExercise: Partial<Exercise>) {
    const routine = routines.find(r => r.id === routineId)
    if (!routine) return

    const exercises = routine.exercises.map(ex => 
      ex.id === exerciseId ? { ...ex, ...updatedExercise } : ex
    )

    await updateDoc(doc(db, 'users', auth.currentUser!.uid, 'routines', routineId), { exercises })
    setEditingExercise(null)
    fetchRoutines()
  }

  async function deleteExercise(routineId: string, exerciseId: string) {
    if (!confirm('Delete this exercise?')) return
    
    const routine = routines.find(r => r.id === routineId)
    if (!routine) return

    const exercises = routine.exercises.filter(ex => ex.id !== exerciseId)
    await updateDoc(doc(db, 'users', auth.currentUser!.uid, 'routines', routineId), { exercises })
    fetchRoutines()
  }

  async function deleteRoutine(id: string) {
    if (!confirm('Delete this entire routine? This cannot be undone.')) return
    await deleteDoc(doc(db, 'users', auth.currentUser!.uid, 'routines', id))
    fetchRoutines()
  }

  async function duplicateRoutine(routine: Routine) {
    if (!auth.currentUser) return
    
    const duplicated = {
      name: `${routine.name} (Copy)`,
      description: routine.description,
      exercises: routine.exercises.map(ex => ({ ...ex, id: crypto.randomUUID() })),
      color: routine.color,
      createdAt: new Date()
    }
    
    await addDoc(collection(db, 'users', auth.currentUser.uid, 'routines'), duplicated)
    fetchRoutines()
  }

  async function updateRoutine(routineId: string, updates: Partial<Routine>) {
    await updateDoc(doc(db, 'users', auth.currentUser!.uid, 'routines', routineId), updates)
    setEditingRoutine(null)
    fetchRoutines()
  }

  return (
    <div className="space-y-6 ">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Workout Routines</h2>
          <p className="text-gray-600 mt-1">Create and manage your workout templates</p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Routine
        </button>
      </div>

      {/* Create Routine Form */}
      {showCreateForm && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Create New Routine</h3>
            <button
              onClick={() => setShowCreateForm(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <div className="grid md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Routine Name *</label>
              <input
                value={routineName}
                onChange={(e) => setRoutineName(e.target.value)}
                placeholder="e.g. Push Day, Upper Body, etc."
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <input
                value={routineDescription}
                onChange={(e) => setRoutineDescription(e.target.value)}
                placeholder="Optional description..."
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={createRoutine}
              disabled={!routineName.trim()}
              className="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              Create Routine
            </button>
            <button
              onClick={() => setShowCreateForm(false)}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Routines Grid */}
      {routines.length === 0 ? (
        <div className="text-center py-12">
          <Dumbbell className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No routines yet</h3>
          <p className="text-gray-600 mb-4">Create your first workout routine to get started</p>
          <button
            onClick={() => setShowCreateForm(true)}
            className="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors"
          >
            Create Your First Routine
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
          {routines.map(routine => (
            <div key={routine.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              {/* Header */}
              <div className={`${routine.color || routineColors[0]} p-4 text-white`}>
                <div className="flex items-center justify-between">
                  {editingRoutine === routine.id ? (
                    <input
                      defaultValue={routine.name}
                      onBlur={(e) => updateRoutine(routine.id, { name: e.target.value })}
                      onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
                      className="bg-transparent border-b border-white/50 text-white placeholder-white/75 focus:outline-none focus:border-white"
                      autoFocus
                    />
                  ) : (
                    <h3 className="text-xl font-bold">{routine.name}</h3>
                  )}
                  
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setEditingRoutine(editingRoutine === routine.id ? null : routine.id)}
                      className="p-1 hover:bg-white/20 rounded"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => duplicateRoutine(routine)}
                      className="p-1 hover:bg-white/20 rounded"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteRoutine(routine.id)}
                      className="p-1 hover:bg-white/20 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                
                {routine.description && (
                  <p className="text-white/90 text-sm mt-1">{routine.description}</p>
                )}
                
                <div className="flex items-center gap-4 mt-2 text-sm text-white/80">
                  <span>{routine.exercises?.length || 0} exercises</span>
                  {routine.lastUsed && (
                    <span>Last used {new Date(routine.lastUsed).toLocaleDateString()}</span>
                  )}
                </div>
              </div>

              {/* Exercises */}
              <div className="p-4">
                <div className="space-y-2 mb-4">
                  {routine.exercises?.map(exercise => (
                    <div key={exercise.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                      {editingExercise?.routineId === routine.id && editingExercise?.exerciseId === exercise.id ? (
                        <div className="flex-1 space-y-2">
                          <input
                            defaultValue={exercise.name}
                            onBlur={(e) => updateExercise(routine.id, exercise.id, { name: e.target.value })}
                            className="w-full p-1 text-sm border rounded focus:ring-1 focus:ring-emerald-500"
                            autoFocus
                          />
                          <div className="flex gap-2">
                            <input
                              defaultValue={exercise.targetReps}
                              onBlur={(e) => updateExercise(routine.id, exercise.id, { targetReps: e.target.value })}
                              placeholder="Target reps"
                              className="flex-1 p-1 text-xs border rounded focus:ring-1 focus:ring-emerald-500"
                            />
                            <input
                              defaultValue={exercise.restTime}
                              onBlur={(e) => updateExercise(routine.id, exercise.id, { restTime: e.target.value })}
                              placeholder="Rest time"
                              className="flex-1 p-1 text-xs border rounded focus:ring-1 focus:ring-emerald-500"
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="flex-1">
                          <div className="font-medium text-gray-900">{exercise.name}</div>
                          <div className="text-xs text-gray-500 flex gap-3">
                            {exercise.targetReps && (
                              <span className="flex items-center gap-1">
                                <Target className="w-3 h-3" />
                                {exercise.targetReps} reps
                              </span>
                            )}
                            {exercise.restTime && (
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {exercise.restTime}
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                      
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setEditingExercise(
                            editingExercise?.exerciseId === exercise.id ? null : 
                            { routineId: routine.id, exerciseId: exercise.id }
                          )}
                          className="p-1 text-gray-400 hover:text-gray-600"
                        >
                          <Edit2 className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => deleteExercise(routine.id, exercise.id)}
                          className="p-1 text-red-400 hover:text-red-600"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add Exercise Form */}
                <div className="space-y-3 border-t border-gray-200 pt-4">
                  <input
                    value={exerciseName}
                    onChange={(e) => setExerciseName(e.target.value)}
                    placeholder="Add exercise (e.g. Bench Press)"
                    className="w-full p-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:border-transparent"
                  />
                  
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={newExercise.targetReps || ''}
                      onChange={(e) => setNewExercise(prev => ({ ...prev, targetReps: e.target.value }))}
                      placeholder="Target reps (optional)"
                      className="p-2 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-emerald-500"
                    />
                    <input
                      value={newExercise.restTime || ''}
                      onChange={(e) => setNewExercise(prev => ({ ...prev, restTime: e.target.value }))}
                      placeholder="Rest time (optional)"
                      className="p-2 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                  
                  <button
                    onClick={() => addExercise(routine.id)}
                    disabled={!exerciseName.trim()}
                    className="w-full flex items-center justify-center gap-2 p-2 text-sm bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Add Exercise
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}