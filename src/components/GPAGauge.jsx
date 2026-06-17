import { classifyGPA, CLASS_COLORS } from '../lib/grading'

const R   = 70   // arc radius
const CX  = 100  // center x
const CY  = 95   // center y
const ARC_LENGTH = Math.PI * R   // half-circle arc length ≈ 219.9

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = (angleDeg - 180) * (Math.PI / 180)
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) }
}

export default function GPAGauge({ gpa, completedCount }) {
  const pct       = gpa != null ? Math.min(gpa / 4.0, 1) : 0
  const fillLen   = pct * ARC_LENGTH
  const emptyLen  = ARC_LENGTH - fillLen
  const cls       = gpa != null ? classifyGPA(gpa) : null

  // Arc from 180° to 360° (left to right)
  const start = polarToCartesian(CX, CY, R, 180)
  const end   = polarToCartesian(CX, CY, R, 360)
  const arcD  = `M ${start.x} ${start.y} A ${R} ${R} 0 0 1 ${end.x} ${end.y}`

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 200 105" className="w-48">
        {/* Track */}
        <path d={arcD} fill="none" stroke="#E5E7EB" strokeWidth="12" strokeLinecap="round" />
        {/* Fill */}
        {gpa != null && (
          <path
            d={arcD}
            fill="none"
            stroke="#C9992A"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={`${fillLen.toFixed(1)} ${emptyLen.toFixed(1)}`}
            style={{ transition: 'stroke-dasharray 0.6s ease' }}
          />
        )}
        {/* GPA value */}
        <text
          x={CX}
          y={CY - 6}
          textAnchor="middle"
          className="font-semibold"
          style={{ fontSize: 22, fontFamily: 'inherit', fill: '#0A1628', fontWeight: 600 }}
        >
          {gpa != null ? gpa.toFixed(2) : '—'}
        </text>
        <text
          x={CX}
          y={CY + 10}
          textAnchor="middle"
          style={{ fontSize: 10, fill: '#6B7280', fontFamily: 'inherit' }}
        >
          / 4.0 GPA
        </text>
        {/* Scale labels */}
        <text x="24"  y={CY + 20} textAnchor="middle" style={{ fontSize: 9, fill: '#9CA3AF' }}>0.0</text>
        <text x="176" y={CY + 20} textAnchor="middle" style={{ fontSize: 9, fill: '#9CA3AF' }}>4.0</text>
      </svg>

      {/* Classification badge */}
      <span className={`mt-1 text-xs font-medium px-3 py-1 rounded-full ${
        cls ? CLASS_COLORS[cls.color] : 'bg-gray-100 text-gray-500'
      }`}>
        {cls ? cls.label : 'No data yet'}
      </span>

      <p className="text-xs text-gray-400 mt-1">
        {completedCount} of 8 semesters entered
      </p>
    </div>
  )
}
