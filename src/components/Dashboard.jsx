
import { useState } from 'react'
import { SEMESTERS, calcCumulativeGPA } from '../lib/grading'
import { useGPA } from '../hooks/useGPA'
import GPAGauge from './GPAGauge'
import SemesterCard from './SemesterCard'
import SummaryTable from './SummaryTable'

const YEARS = [1, 2, 3, 4]

export default function Dashboard() {
  const [activeYear, setActiveYear] = useState(1)

  const {
    semesterData,
    loading,
    saving,
    error,
    upsertSemesterGPA,
    saveUnits,
    deleteSemester,
    resetAll,
  } = useGPA()

  const allGPAs        = SEMESTERS.map(s => semesterData[s.id]?.computedGPA ?? null)
  const cumulativeGPA  = calcCumulativeGPA(allGPAs)
  const completedCount = allGPAs.filter(v => v != null).length
  const semestersForYear = SEMESTERS.filter(s => s.year === activeYear)

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-kca-navy sticky top-0 z-10 shadow">
  <div className="max-w-lg mx-auto px-4 py-3 flex flex-col items-center text-center">
    <img src="/kca-logo.png" alt="KCA University" className="h-8 w-auto object-contain mb-1" />
    <h1 className="text-white font-bold text-sm">KCA GPA Calculator</h1>
    <p className="text-blue-300 text-xs mt-0.5">KCA University</p>
  </div>
</header>

      <main className="max-w-lg mx-auto px-4 pb-10">
        <div className="py-6 flex justify-center">
          <GPAGauge gpa={cumulativeGPA} completedCount={completedCount} />
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 text-sm px-4 py-2.5 rounded-lg mb-4">{error}</div>
        )}

        <div className="flex rounded-xl bg-white border border-gray-100 shadow-sm p-1 mb-4">
          {YEARS.map(y => (
            <button
              key={y}
              onClick={() => setActiveYear(y)}
              className={`flex-1 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                activeYear === y ? 'bg-kca-navy text-white' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Year {y}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {semestersForYear.map(sem => (
            <SemesterCard
              key={sem.id}
              semester={sem}
              data={semesterData[sem.id]}
              onSaveGPA={upsertSemesterGPA}
              onSaveUnits={saveUnits}
              onDelete={deleteSemester}
              saving={saving}
            />
          ))}
        </div>

        <SummaryTable semesterData={semesterData} onReset={resetAll} />
      </main>
    </div>
  )
}
