// KCA University grading scale (from official Registrar letter, Sep 2021)
export const GRADE_TABLE = [
  { min: 73, max: 100, grade: 'A',  pts: 4.0 },
  { min: 70, max: 72,  grade: 'A-', pts: 3.7 },
  { min: 67, max: 69,  grade: 'B+', pts: 3.3 },
  { min: 64, max: 66,  grade: 'B',  pts: 3.0 },
  { min: 60, max: 63,  grade: 'B-', pts: 2.7 },
  { min: 57, max: 59,  grade: 'C+', pts: 2.3 },
  { min: 54, max: 56,  grade: 'C',  pts: 2.0 },
  { min: 50, max: 53,  grade: 'C-', pts: 1.7 },
  { min: 47, max: 49,  grade: 'D+', pts: 1.3 },
  { min: 44, max: 46,  grade: 'D',  pts: 1.0 },
  { min: 40, max: 43,  grade: 'D-', pts: 0.7 },
  { min: 0,  max: 39,  grade: 'F',  pts: 0.0 },
]

export const SEMESTERS = [
  { id: '1.1', label: 'Semester 1.1', year: 1, yearLabel: 'Year 1' },
  { id: '1.2', label: 'Semester 1.2', year: 1, yearLabel: 'Year 1' },
  { id: '2.1', label: 'Semester 2.1', year: 2, yearLabel: 'Year 2' },
  { id: '2.2', label: 'Semester 2.2', year: 2, yearLabel: 'Year 2' },
  { id: '3.1', label: 'Semester 3.1', year: 3, yearLabel: 'Year 3' },
  { id: '3.2', label: 'Semester 3.2', year: 3, yearLabel: 'Year 3' },
  { id: '4.1', label: 'Semester 4.1', year: 4, yearLabel: 'Year 4' },
  { id: '4.2', label: 'Semester 4.2', year: 4, yearLabel: 'Year 4' },
]

/** Convert a 0–100 mark to its GPA points */
export function markToPoints(mark) {
  const m = parseFloat(mark)
  if (isNaN(m) || m < 0 || m > 100) return null
  const row = GRADE_TABLE.find(r => m >= r.min && m <= r.max)
  return row ? row : null
}

/** Weighted GPA from an array of { mark, credits } units */
export function calcWeightedGPA(units) {
  const valid = units.filter(u => u.mark !== '' && u.mark != null && u.credits > 0)
  if (!valid.length) return null
  let weightedSum = 0
  let creditSum   = 0
  for (const u of valid) {
    const row = markToPoints(u.mark)
    if (!row) continue
    weightedSum += row.pts * u.credits
    creditSum   += u.credits
  }
  return creditSum > 0 ? weightedSum / creditSum : null
}

/** Cumulative GPA from array of semester GPA values */
export function calcCumulativeGPA(semGPAs) {
  const valid = semGPAs.filter(v => v != null && !isNaN(v))
  if (!valid.length) return null
  return valid.reduce((a, b) => a + b, 0) / valid.length
}

/** Classify a GPA into degree classification */
export function classifyGPA(gpa) {
  if (gpa == null) return null
  if (gpa >= 3.7) return { label: 'First Class',          color: 'green'  }
  if (gpa >= 2.7) return { label: 'Second Class Upper',   color: 'blue'   }
  if (gpa >= 1.7) return { label: 'Second Class Lower',   color: 'yellow' }
  if (gpa >= 0.7) return { label: 'Pass',                 color: 'gray'   }
  return              { label: 'Fail',                    color: 'red'    }
}

// Tailwind color map for classification badges
export const CLASS_COLORS = {
  green:  'bg-green-100  text-green-800',
  blue:   'bg-blue-100   text-blue-800',
  yellow: 'bg-yellow-100 text-yellow-800',
  gray:   'bg-gray-100   text-gray-700',
  red:    'bg-red-100    text-red-800',
}
