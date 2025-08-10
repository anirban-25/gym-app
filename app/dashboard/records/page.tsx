'use client'
import { useEffect, useState } from 'react'
import { db, auth } from '@/firebase/clientApp'
import { collection, getDocs } from 'firebase/firestore'
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, ChartOptions } from 'chart.js'
import { Line, Bar } from 'react-chartjs-2'
import { TrendingUp, Award, Calendar, Target, Filter, Download, BarChart3, LineChart } from 'lucide-react'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend)

interface WorkoutLog {
  date: string
  weekday: string
  weight?: string
  routineId: string
  exercises: {
    name: string
    sets: { kg: string; reps: string }[]
  }[]
  duration?: number
  createdAt: Date
}

interface ExerciseStats {
  name: string
  maxWeight: number
  totalVolume: number
  workoutCount: number
  lastWorkout: string
  progression: number[]
}

export default function RecordsPage() {
  const [exercise, setExercise] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState(new Date().toISOString().slice(0, 10))
  const [logs, setLogs] = useState<WorkoutLog[]>([])
  const [allExercises, setAllExercises] = useState<string[]>([])
  const [exerciseStats, setExerciseStats] = useState<ExerciseStats[]>([])
  const [viewType, setViewType] = useState<'weight' | 'volume' | 'frequency'>('weight')
  const [chartType, setChartType] = useState<'line' | 'bar'>('line')
  const [selectedPeriod, setSelectedPeriod] = useState<'1m' | '3m' | '6m' | '1y' | 'all'>('3m')

  async function fetchLogs() {
    if (!auth.currentUser) return
    const snap = await getDocs(collection(db, 'users', auth.currentUser.uid, 'logs'))
    const allLogs = snap.docs.map(d => d.data()) as WorkoutLog[]
    
    // Extract all unique exercises
    const exercises = new Set<string>()
    allLogs.forEach(log => {
      log.exercises?.forEach(ex => exercises.add(ex.name))
    })
    setAllExercises(Array.from(exercises).sort())
    
    // Calculate exercise statistics
    calculateExerciseStats(allLogs)
    
    // Filter logs based on current criteria
    filterLogs(allLogs)
  }

  function calculateExerciseStats(allLogs: WorkoutLog[]) {
    const stats: { [key: string]: ExerciseStats } = {}
    
    allLogs.forEach(log => {
      log.exercises?.forEach(ex => {
        if (!stats[ex.name]) {
          stats[ex.name] = {
            name: ex.name,
            maxWeight: 0,
            totalVolume: 0,
            workoutCount: 0,
            lastWorkout: '',
            progression: []
          }
        }
        
        const exerciseStat = stats[ex.name]
        exerciseStat.workoutCount++
        exerciseStat.lastWorkout = log.date
        
        ex.sets?.forEach(set => {
          const weight = Number(set.kg || 0)
          const reps = Number(set.reps || 0)
          
          if (weight > exerciseStat.maxWeight) {
            exerciseStat.maxWeight = weight
          }
          
          exerciseStat.totalVolume += weight * reps
        })
      })
    })
    
    setExerciseStats(Object.values(stats).sort((a, b) => b.totalVolume - a.totalVolume))
  }

  function filterLogs(allLogs: WorkoutLog[]) {
    let filtered = allLogs.filter((l: WorkoutLog) => {
      if (!l.exercises) return false
      if (fromDate && l.date < fromDate) return false
      if (toDate && l.date > toDate) return false
      if (exercise && !l.exercises.some((ex: any) => ex.name === exercise)) return false
      return true
    })
    
    // Apply period filter
    if (selectedPeriod !== 'all') {
      const now = new Date()
      const periodDays = {
        '1m': 30,
        '3m': 90,
        '6m': 180,
        '1y': 365
      }
      const cutoffDate = new Date(now.getTime() - periodDays[selectedPeriod] * 24 * 60 * 60 * 1000)
      filtered = filtered.filter(l => new Date(l.date) >= cutoffDate)
    }
    
    filtered.sort((a: WorkoutLog, b: WorkoutLog) => a.date.localeCompare(b.date))
    setLogs(filtered)
  }

  useEffect(() => { fetchLogs() }, [])
  useEffect(() => { fetchLogs() }, [exercise, fromDate, toDate, selectedPeriod])

  function getChartData() {
    if (viewType === 'weight') {
      return {
        labels: logs.map(l => new Date(l.date).toLocaleDateString()),
        datasets: [{
          label: `${exercise} - Max Weight (kg)`,
          data: logs.map(l => {
            const ex = l.exercises.find((e: any) => e.name === exercise)
            if (!ex) return 0
            return Math.max(...(ex.sets || []).map((s: any) => Number(s.kg || 0)))
          }),
          borderColor: 'rgb(16, 185, 129)',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          tension: 0.3,
          fill: true
        }]
      }
    } else if (viewType === 'volume') {
      return {
        labels: logs.map(l => new Date(l.date).toLocaleDateString()),
        datasets: [{
          label: `${exercise} - Total Volume (kg)`,
          data: logs.map(l => {
            const ex = l.exercises.find((e: any) => e.name === exercise)
            if (!ex) return 0
            return (ex.sets || []).reduce((total: number, set: any) => 
              total + (Number(set.kg || 0) * Number(set.reps || 0)), 0
            )
          }),
          borderColor: 'rgb(99, 102, 241)',
          backgroundColor: 'rgba(99, 102, 241, 0.1)',
          tension: 0.3,
          fill: true
        }]
      }
    } else {
      // Frequency - workouts per week
      const weeklyData: { [key: string]: number } = {}
      logs.forEach(l => {
        const week = getWeekKey(new Date(l.date))
        weeklyData[week] = (weeklyData[week] || 0) + 1
      })
      
      return {
        labels: Object.keys(weeklyData),
        datasets: [{
          label: 'Workouts per Week',
          data: Object.values(weeklyData),
          borderColor: 'rgb(245, 101, 101)',
          backgroundColor: 'rgba(245, 101, 101, 0.1)',
          tension: 0.3,
          fill: true
        }]
      }
    }
  }

  function getWeekKey(date: Date) {
    const startOfYear = new Date(date.getFullYear(), 0, 1)
    const days = Math.floor((date.getTime() - startOfYear.getTime()) / (24 * 60 * 60 * 1000))
    const weekNumber = Math.ceil((days + startOfYear.getDay() + 1) / 7)
    return `${date.getFullYear()}-W${weekNumber}`
  }

  const chartOptions: ChartOptions<'line' | 'bar'> = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
      },
      x: {
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
      },
    },
  }

  function exportData() {
    if (!exercise || logs.length === 0) return
    
    const csvData = logs.map(l => {
      const ex = l.exercises.find((e: any) => e.name === exercise)
      if (!ex) return null
      
      return ex.sets.map((set: any, index: number) => ({
        Date: l.date,
        Exercise: exercise,
        Set: index + 1,
        Weight: set.kg || 0,
        Reps: set.reps || 0,
        Volume: (Number(set.kg || 0) * Number(set.reps || 0))
      }))
    }).flat().filter(Boolean)
    
    const csv = [
      Object.keys(csvData[0] || {}).join(','),
      ...csvData.map(row => Object.values(row || {}).join(','))
    ].join('\n')
    
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${exercise}_progress.csv`
    a.click()
  }

  return (
    <div className="space-y-6 ">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Progress & Records</h2>
          <p className="text-gray-600 mt-1">Track your strength progression and personal records</p>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white p-6 rounded-xl">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-emerald-100">Total Workouts</p>
              <p className="text-2xl font-bold">{logs.length}</p>
            </div>
            <Calendar className="w-8 h-8 text-emerald-200" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white p-6 rounded-xl">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100">Exercises Tracked</p>
              <p className="text-2xl font-bold">{allExercises.length}</p>
            </div>
            <Target className="w-8 h-8 text-blue-200" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-purple-500 to-pink-600 text-white p-6 rounded-xl">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100">Best Exercise</p>
              <p className="text-lg font-bold truncate">
                {exerciseStats[0]?.name || 'N/A'}
              </p>
            </div>
            <Award className="w-8 h-8 text-purple-200" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-orange-500 to-red-600 text-white p-6 rounded-xl">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100">Total Volume</p>
              <p className="text-2xl font-bold">
                {Math.round(exerciseStats.reduce((sum, ex) => sum + ex.totalVolume, 0) / 1000)}k
              </p>
            </div>
            <TrendingUp className="w-8 h-8 text-orange-200" />
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Chart Section */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Progress Analysis</h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setChartType(chartType === 'line' ? 'bar' : 'line')}
                  className="p-2 text-gray-500 hover:text-gray-700 border border-gray-300 rounded-lg"
                >
                  {chartType === 'line' ? <BarChart3 className="w-4 h-4" /> : <LineChart className="w-4 h-4" />}
                </button>
                {exercise && (
                  <button
                    onClick={exportData}
                    className="flex items-center gap-2 px-3 py-2 text-emerald-600 border border-emerald-600 rounded-lg hover:bg-emerald-50"
                  >
                    <Download className="w-4 h-4" />
                    Export
                  </button>
                )}
              </div>
            </div>

            {/* Controls */}
            <div className="grid md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Exercise</label>
                <select
                  value={exercise}
                  onChange={(e) => setExercise(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                >
                  <option value="">-- Select Exercise --</option>
                  {allExercises.map(ex => (
                    <option key={ex} value={ex}>{ex}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">View Type</label>
                <select
                  value={viewType}
                  onChange={(e) => setViewType(e.target.value as any)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  disabled={!exercise}
                >
                  <option value="weight">Max Weight Progression</option>
                  <option value="volume">Total Volume</option>
                  <option value="frequency">Workout Frequency</option>
                </select>
              </div>
            </div>

            {/* Time Period Buttons */}
            <div className="flex gap-2 mb-6">
              {[
                { key: '1m', label: '1M' },
                { key: '3m', label: '3M' },
                { key: '6m', label: '6M' },
                { key: '1y', label: '1Y' },
                { key: 'all', label: 'All' }
              ].map(period => (
                <button
                  key={period.key}
                  onClick={() => setSelectedPeriod(period.key as any)}
                  className={`px-3 py-1 text-sm rounded-lg transition-colors ${
                    selectedPeriod === period.key
                      ? 'bg-emerald-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {period.label}
                </button>
              ))}
            </div>

            {/* Date Range */}
            <div className="grid md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">From Date</label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">To Date</label>
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Chart */}
            <div className="h-96">
              {exercise && logs.length > 0 ? (
                chartType === 'line' ? (
                  <Line data={getChartData()} options={chartOptions} />
                ) : (
                  <Bar data={getChartData()} options={chartOptions} />
                )
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500">
                  <div className="text-center">
                    <BarChart3 className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                    <p>Select an exercise to view progress</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Workout Details */}
          {exercise && logs.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Workout Details</h3>
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {logs.map((log, idx) => {
                  const ex = log.exercises.find((e: any) => e.name === exercise)
                  if (!ex) return null
                  
                  return (
                    <div key={idx} className="border border-gray-200 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-gray-900">
                          {new Date(log.date).toLocaleDateString()}
                        </span>
                        <span className="text-sm text-gray-500">{log.weekday}</span>
                      </div>
                      <div className="text-sm text-gray-600">
                        <span className="font-medium">{ex.sets?.length || 0} sets: </span>
                        {ex.sets?.map((s: any, i: number) => (
                          <span key={i} className="mr-2">
                            {s.kg}kg × {s.reps}
                            {i < (ex.sets?.length || 0) - 1 ? ',' : ''}
                          </span>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        {/* Exercise Stats Sidebar */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Exercise Stats</h3>
            
            {exerciseStats.length === 0 ? (
              <p className="text-gray-500 text-sm">No exercise data yet</p>
            ) : (
              <div className="space-y-3">
                {exerciseStats.slice(0, 10).map((stat) => (
                  <div
                    key={stat.name}
                    className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                      exercise === stat.name
                        ? 'border-emerald-500 bg-emerald-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setExercise(stat.name)}
                  >
                    <div className="font-medium text-gray-900 mb-1">{stat.name}</div>
                    <div className="text-sm text-gray-600 space-y-1">
                      <div className="flex justify-between">
                        <span>Max Weight:</span>
                        <span className="font-medium">{stat.maxWeight}kg</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total Volume:</span>
                        <span className="font-medium">{Math.round(stat.totalVolume)}kg</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Workouts:</span>
                        <span className="font-medium">{stat.workoutCount}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Last:</span>
                        <span className="font-medium">{new Date(stat.lastWorkout).toLocaleDateString()}</span>
                      </div>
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