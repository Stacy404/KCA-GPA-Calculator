
import { useState, useEffect } from 'react'
import { calcWeightedGPA, SEMESTERS } from '../lib/grading'

const STORAGE_KEY = 'kca_gpa_data'

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}

function buildEmpty() {
  return Object.fromEntries(
    SEMESTERS.map(s => [s.id, { directGPA: null, units: [], computedGPA: null }])
  )
}

export function useGPA() {
  const [semesterData, setSemesterData] = useState(() => {
    const saved = loadFromStorage()
    return saved ?? buildEmpty()
  })
  const [saving, setSaving] = useState(false)
  const [error]  = useState(null)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(semesterData))
  }, [semesterData])

  function upsertSemesterGPA(semId, gpaValue) {
    setSaving(true)
    const numeric = gpaValue !== '' && gpaValue != null ? parseFloat(gpaValue) : null
    setSemesterData(prev => ({
      ...prev,
      [semId]: { directGPA: numeric, units: [], computedGPA: numeric },
    }))
    setSaving(false)
  }

  function saveUnits(semId, units) {
    setSaving(true)
    const computedGPA = calcWeightedGPA(units)
    setSemesterData(prev => ({
      ...prev,
      [semId]: { directGPA: null, units, computedGPA },
    }))
    setSaving(false)
  }

  function deleteSemester(semId) {
    setSemesterData(prev => ({
      ...prev,
      [semId]: { directGPA: null, units: [], computedGPA: null },
    }))
  }

  function resetAll() {
    setSemesterData(buildEmpty())
    localStorage.removeItem(STORAGE_KEY)
  }

  return {
    semesterData,
    loading: false,
    saving,
    error,
    upsertSemesterGPA,
    saveUnits,
    deleteSemester,
    resetAll,
  }
}
