'use client'
import { useEffect, useState } from 'react'
import { db, auth } from '@/firebase/clientApp'
import { collection, addDoc, getDocs, doc, updateDoc, query, orderBy, deleteDoc, where } from 'firebase/firestore'
import { Calendar, Plus, Trash2, Save, Dumbbell, Weight, Timer, Edit2 } from 'lucide-react'

function dateKey(d: Date) { return d.toISOString().slice(0,10) }

interface Exercise {
  name: string
  sets: { kg: string; reps: string; restTime?: string }[]
}

interface WorkoutLog {
  id: string
  date: string
  weekday: string
  weight: string
  routineId: string
  exercises: Exercise[]
  duration?: number
  notes?: string
  createdAt: Date
}

export default function LogsPage(){
  const [selectedDate, setSelectedDate] = useState(dateKey(new Date()))
  const [routines, setRoutines] = useState<any[]>([])
  const [selectedRoutineId, setSelectedRoutineId] = useState<string | null>(null)
  const [weight, setWeight] = useState('')
  const [exerciseLogs, setExerciseLogs] = useState<Exercise[]>([])
  const [notes, setNotes] = useState('')
  const [startTime, setStartTime] = useState<Date | null>(null)
  const [duration, setDuration] = useState(0)
  const [recentLogs, setRecentLogs] = useState<WorkoutLog[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [activeExercise, setActiveExercise] = useState<number | null>(null)
  const [existingWorkout, setExistingWorkout] = useState<WorkoutLog | null>(null)
  const [isEditing, setIsEditing] = useState(false)

  async function fetchWorkoutForDate(date: string) {
    if (!auth.currentUser) return
    
    const q = query(
      collection(db, 'users', auth.currentUser.uid, 'logs'),
      where('date', '==', date)
    )
    const snap = await getDocs(q)
    
    if (!snap.empty) {
      const workoutData = { id: snap.docs[0].id, ...snap.docs[0].data() } as WorkoutLog
      setExistingWorkout(workoutData)
      setIsEditing(true)
      
      // Populate form with existing data
      setWeight(workoutData.weight || '')
      setNotes(workoutData.notes || '')
      setSelectedRoutineId(workoutData.routineId || null)
      
      // Set exercises from existing workout - ensure all exercises have proper structure
      const existingExercises = (workoutData.exercises || []).map(ex => ({
        name: ex.name,
        sets: ex.sets && ex.sets.length > 0 ? ex.sets : [{ kg: '', reps: '', restTime: '' }]
      }))
      
      // If there's a routine selected, merge with routine exercises
      if (workoutData.routineId) {
        // We'll wait for routines to be loaded first, then merge in useEffect
        setExerciseLogs(existingExercises)
      } else {
        setExerciseLogs(existingExercises)
      }
    } else {
      // No workout for this date, reset form
      setExistingWorkout(null)
      setIsEditing(false)
      setWeight('')
      setNotes('')
      setSelectedRoutineId(null)
      setExerciseLogs([])
    }
  }

  // New function to merge routine exercises with existing workout
  function mergeRoutineWithExistingWorkout() {
    if (!isEditing || !existingWorkout || !selectedRoutineId) return
    
    const routine = routines.find(r => r.id === selectedRoutineId)
    if (!routine?.exercises) return
    
    const existingExercises = existingWorkout.exercises || []
    const routineExercises = routine.exercises || []
    
    // Create a map of existing exercises by name
    const existingExerciseMap = new Map()
    existingExercises.forEach(ex => {
      existingExerciseMap.set(ex.name, ex)
    })
    
    // Merge routine exercises with existing ones
    const mergedExercises = routineExercises.map((routineEx: any) => {
      const existingEx = existingExerciseMap.get(routineEx.name)
      if (existingEx) {
        // Use existing exercise data
        return {
          name: existingEx.name,
          sets: existingEx.sets && existingEx.sets.length > 0 ? existingEx.sets : [{ kg: '', reps: '', restTime: '' }]
        }
      } else {
        // Add routine exercise as empty
        return {
          name: routineEx.name,
          sets: [{ kg: '', reps: '', restTime: '' }]
        }
      }
    })
    
    // Add any existing exercises that aren't in the routine
    existingExercises.forEach(ex => {
      const isInRoutine = routineExercises.some((rEx: any) => rEx.name === ex.name)
      if (!isInRoutine) {
        mergedExercises.push({
          name: ex.name,
          sets: ex.sets && ex.sets.length > 0 ? ex.sets : [{ kg: '', reps: '', restTime: '' }]
        })
      }
    })
    
    setExerciseLogs(mergedExercises)
  }

  async function fetchRoutines(){ 
    if (!auth.currentUser) return
    const snap = await getDocs(collection(db, 'users', auth.currentUser.uid, 'routines'))
    setRoutines(snap.docs.map(d=>({ id:d.id, ...d.data() })))
  }

  async function fetchRecentLogs() {
    if (!auth.currentUser) return
    const q = query(collection(db, 'users', auth.currentUser.uid, 'logs'), orderBy('createdAt', 'desc'))
    const snap = await getDocs(q)
    const logs = snap.docs.map(d => ({ id: d.id, ...d.data() })).slice(0, 5)
    setRecentLogs(logs as WorkoutLog[])
  }

  useEffect(()=>{ 
    fetchRoutines()
    fetchRecentLogs()
  }, [])

  useEffect(() => {
    fetchWorkoutForDate(selectedDate)
  }, [selectedDate])

  // Merge routine exercises when editing and routines are loaded
  useEffect(() => {
    if (isEditing && existingWorkout && selectedRoutineId && routines.length > 0) {
      mergeRoutineWithExistingWorkout()
    }
  }, [isEditing, existingWorkout, selectedRoutineId, routines])

  function pickRoutine(id:string){ 
    setSelectedRoutineId(id)
    const r = routines.find(x=>x.id===id)
    
    if (r?.exercises) {
      if (isEditing) {
        // When editing, add routine exercises that aren't already in the workout
        const existingExerciseNames = exerciseLogs.map(ex => ex.name)
        const newExercises = r.exercises
          .filter((ex: any) => !existingExerciseNames.includes(ex.name))
          .map((ex: any) => ({
            name: ex.name,
            sets: [{ kg: '', reps: '', restTime: '' }]
          }))
        
        setExerciseLogs(prev => [...prev, ...newExercises])
      } else {
        // New workout - replace exercises completely
        setExerciseLogs(r.exercises.map((ex: any) => ({
          name: ex.name,
          sets: [{ kg: '', reps: '', restTime: '' }]
        })))
        setStartTime(new Date())
      }
    }
  }

  function setSet(exIndex:number, setIndex:number, field:'kg'|'reps'|'restTime', value:string){ 
    const c = JSON.parse(JSON.stringify(exerciseLogs))
    c[exIndex].sets = c[exIndex].sets || []
    c[exIndex].sets[setIndex] = c[exIndex].sets[setIndex] || { kg:'', reps:'', restTime: '' }
    c[exIndex].sets[setIndex][field] = value
    setExerciseLogs(c)
  }

  function addSet(exIndex: number) {
    const c = JSON.parse(JSON.stringify(exerciseLogs))
    c[exIndex].sets.push({ kg: '', reps: '', restTime: '' })
    setExerciseLogs(c)
  }

  function removeSet(exIndex: number, setIndex: number) {
    const c = JSON.parse(JSON.stringify(exerciseLogs))
    c[exIndex].sets.splice(setIndex, 1)
    setExerciseLogs(c)
  }

  function addCustomExercise() {
    const exerciseName = prompt('Enter exercise name:')
    if (exerciseName?.trim()) {
      const newExercise: Exercise = {
        name: exerciseName.trim(),
        sets: [{ kg: '', reps: '', restTime: '' }]
      }
      setExerciseLogs(prev => [...prev, newExercise])
    }
  }

  function removeExercise(exIndex: number) {
    if (confirm('Remove this exercise from the workout?')) {
      const updated = exerciseLogs.filter((_, index) => index !== exIndex)
      setExerciseLogs(updated)
    }
  }

  function copyLastWorkout(exerciseName: string, exIndex: number) {
    // Find the most recent workout with this exercise
    const lastLog = recentLogs.find(log => 
      log.exercises.some(ex => ex.name === exerciseName)
    )
    
    if (lastLog) {
      const lastExercise = lastLog.exercises.find(ex => ex.name === exerciseName)
      if (lastExercise) {
        const c = JSON.parse(JSON.stringify(exerciseLogs))
        c[exIndex].sets = lastExercise.sets.map(set => ({ ...set }))
        setExerciseLogs(c)
      }
    }
  }

  async function submit(){
    if (!auth.currentUser) return
    
    // Check if a workout already exists for this date (only when creating new)
    if (!isEditing) {
      const q = query(
        collection(db, 'users', auth.currentUser.uid, 'logs'),
        where('date', '==', selectedDate)
      )
      const existingSnap = await getDocs(q)
      
      if (!existingSnap.empty) {
        alert('A workout already exists for this date. Please select a different date or edit the existing workout.')
        return
      }
    }
    
    setIsLoading(true)
    
    const workoutDuration = startTime ? Math.round((Date.now() - startTime.getTime()) / 1000 / 60) : (existingWorkout?.duration || 0)
    
    const payload = { 
      date: selectedDate, 
      weekday: new Date(selectedDate).toLocaleString('en-GB',{weekday:'long'}), 
      weight: weight || null, 
      routineId: selectedRoutineId, 
      exercises: exerciseLogs.filter(ex => ex.sets.some(set => set.kg || set.reps)),
      duration: workoutDuration,
      notes: notes || null,
      createdAt: existingWorkout?.createdAt || new Date(),
      updatedAt: new Date()
    }
    
    try {
      if (isEditing && existingWorkout) {
        // Update existing workout
        await updateDoc(doc(db, 'users', auth.currentUser.uid, 'logs', existingWorkout.id), payload)
        alert('Workout updated successfully! ✏️')
      } else {
        // Create new workout
        await addDoc(collection(db, 'users', auth.currentUser.uid, 'logs'), payload)
        alert('Workout saved successfully! 🎉')
      }
      
      fetchRecentLogs()
      fetchWorkoutForDate(selectedDate) // Refresh the current workout data
    } catch (error) {
      alert('Error saving workout')
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  async function deleteCurrentWorkout() {
    if (!auth.currentUser || !existingWorkout) return
    if (!confirm('Delete this workout? This cannot be undone.')) return
    
    try {
      await deleteDoc(doc(db, 'users', auth.currentUser.uid, 'logs', existingWorkout.id))
      
      // Reset form
      setExistingWorkout(null)
      setIsEditing(false)
      setExerciseLogs([])
      setSelectedRoutineId(null)
      setWeight('')
      setNotes('')
      setStartTime(null)
      
      fetchRecentLogs()
      alert('Workout deleted successfully')
    } catch (error) {
      alert('Error deleting workout')
      console.error(error)
    }
  }

  function startNewWorkout() {
    setExistingWorkout(null)
    setIsEditing(false)
    setExerciseLogs([])
    setSelectedRoutineId(null)
    setWeight('')
    setNotes('')
    setStartTime(null)
  }

  async function deleteLog(logId: string) {
    if (!auth.currentUser) return
    if (!confirm('Delete this workout log?')) return
    
    await deleteDoc(doc(db, 'users', auth.currentUser.uid, 'logs', logId))
    fetchRecentLogs()
  }

  const selectedRoutine = routines.find(r => r.id === selectedRoutineId)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-gray-900">Workout Log</h2>
        <div className="flex items-center gap-3">
          {isEditing && (
            <div className="flex items-center gap-2 text-blue-600 bg-blue-50 px-3 py-1 rounded-full text-sm">
              <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
              Editing Workout
            </div>
          )}
          {startTime && (
            <div className="flex items-center gap-2 text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
              <Timer className="w-4 h-4" />
              <span className="font-medium">
                {Math.floor((Date.now() - startTime.getTime()) / 1000 / 60)}m
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Workout Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Existing Workout Alert */}
          {isEditing && existingWorkout && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                    <Edit2 className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h3 className="font-medium text-blue-900">Editing Workout</h3>
                    <p className="text-sm text-blue-600">
                      Make changes to your workout from {new Date(selectedDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <button
                  onClick={startNewWorkout}
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium px-3 py-1 rounded-lg hover:bg-blue-100"
                >
                  Cancel Edit
                </button>
              </div>
            </div>
          )}

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Workout Details</h3>
            
            {/* Date and Weight */}
            <div className="grid md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Calendar className="w-4 h-4 inline mr-1" />
                  Date
                </label>
                <input 
                  type="date" 
                  value={selectedDate} 
                  onChange={(e)=>setSelectedDate(e.target.value)} 
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
                <p className="text-sm text-gray-500 mt-1">
                  {new Date(selectedDate).toLocaleString('en-GB',{weekday:'long', month: 'long', day: 'numeric'})}
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Weight className="w-4 h-4 inline mr-1" />
                  Body Weight (kg)
                </label>
                <input 
                  value={weight} 
                  onChange={(e)=>setWeight(e.target.value)} 
                  placeholder="e.g. 72.5" 
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Routine Selection */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Dumbbell className="w-4 h-4 inline mr-1" />
                Select Routine
              </label>
              <select 
                value={selectedRoutineId ?? ''} 
                onChange={(e)=>pickRoutine(e.target.value)} 
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              >
                <option value="">-- Choose a routine --</option>
                {routines.map(r=> (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
              {selectedRoutine && (
                <p className="text-sm text-gray-500 mt-1">
                  {selectedRoutine.exercises?.length || 0} exercises
                </p>
              )}
              {isEditing && !selectedRoutineId && (
                <p className="text-sm text-amber-600 mt-1">
                  💡 Select a routine to add more exercises to this workout
                </p>
              )}
              
              {/* Add Custom Exercise Button */}
              <button
                onClick={addCustomExercise}
                className="mt-2 text-sm text-emerald-600 hover:text-emerald-700 font-medium"
              >
                + Add Custom Exercise
              </button>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Notes (optional)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="How did the workout feel? Any observations..."
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none"
                rows={3}
              />
            </div>
          </div>

          {/* Exercises */}
          {exerciseLogs.length > 0 && (
            <div className="space-y-4">
              {exerciseLogs.map((ex, i) => (
                <div 
                  key={i} 
                  className="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-6 transition-all"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-lg font-semibold text-gray-900">{ex.name}</h4>
                    <div className="flex gap-2">
                      <button
                        onClick={() => copyLastWorkout(ex.name, i)}
                        className="text-sm text-emerald-600 hover:text-emerald-700 font-medium"
                      >
                        Copy Last
                      </button>
                      <button
                        onClick={() => removeExercise(i)}
                        className="text-sm text-red-600 hover:text-red-700 font-medium"
                      >
                        Remove
                      </button>
                      <button
                        onClick={() => setActiveExercise(activeExercise === i ? null : i)}
                        className="text-sm text-gray-500 hover:text-gray-700"
                      >
                        {activeExercise === i ? 'Collapse' : 'Expand'}
                      </button>
                    </div>
                  </div>

                  {/* Always show exercise content - no collapse by default */}
                  <div className="grid grid-cols-4 gap-2 text-sm font-medium text-gray-700 mb-2">
                    <span>Set</span>
                    <span>Weight (kg)</span>
                    <span>Reps</span>
                    <span></span>
                  </div>

                  <div className="space-y-2">
                    {ex.sets.map((set, si) => (
                      <div key={si} className="grid grid-cols-4 gap-2 items-center">
                        <span className="text-sm font-medium text-gray-500">{si + 1}</span>
                        <input
                          value={set.kg}
                          onChange={(e) => setSet(i, si, 'kg', e.target.value)}
                          placeholder="0"
                          className="p-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:border-transparent"
                        />
                        <input
                          value={set.reps}
                          onChange={(e) => setSet(i, si, 'reps', e.target.value)}
                          placeholder="0"
                          className="p-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:border-transparent"
                        />
                        <button
                          onClick={() => removeSet(i, si)}
                          className="text-red-500 hover:text-red-700 p-1"
                          disabled={ex.sets.length === 1}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => addSet(i)}
                    className="mt-3 flex items-center gap-2 text-emerald-600 hover:text-emerald-700 font-medium"
                  >
                    <Plus className="w-4 h-4" />
                    Add Set
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Save/Update Button */}
          {exerciseLogs.length > 0 && (
            <div className="flex gap-3">
              <button
                onClick={submit}
                disabled={isLoading || !exerciseLogs.some(ex => ex.sets.some(set => set.kg || set.reps))}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-emerald-500 text-white rounded-xl font-semibold hover:bg-emerald-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              >
                <Save className="w-5 h-5" />
                {isLoading ? 'Saving...' : isEditing ? 'Update Workout' : 'Save Workout'}
              </button>
              
              {isEditing && (
                <button
                  onClick={deleteCurrentWorkout}
                  className="flex items-center justify-center gap-2 px-6 py-4 bg-red-500 text-white rounded-xl font-semibold hover:bg-red-600 transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                  Delete
                </button>
              )}
            </div>
          )}

          {/* No exercises message */}
          {exerciseLogs.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <Dumbbell className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p className="text-lg font-medium">No exercises yet</p>
              <p className="text-sm">Select a routine or add a custom exercise to get started</p>
            </div>
          )}
        </div>

        {/* Recent Workouts Sidebar */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Workouts</h3>
            
            {recentLogs.length === 0 ? (
              <p className="text-gray-500 text-sm">No workouts yet</p>
            ) : (
              <div className="space-y-3">
                {recentLogs.map((log) => (
                  <div key={log.id} className="border border-gray-200 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-gray-900">{log.date}</span>
                      <button
                        onClick={() => deleteLog(log.id)}
                        className="text-red-500 hover:text-red-700 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="text-sm text-gray-600">
                      <p>{log.exercises?.length || 0} exercises</p>
                      {log.duration && <p>{log.duration}m duration</p>}
                      {log.weight && <p>{log.weight}kg bodyweight</p>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}