import { exportGPAReportToPDF } from '../lib/pdfExport'
import { SEMESTERS, classifyGPA, CLASS_COLORS, calcCumulativeGPA } from '../lib/grading'


export default function SummaryTable({ semesterData, onReset }) {
  const rows = SEMESTERS
    .map(s => ({ ...s, gpa: semesterData[s.id]?.computedGPA ?? null }))
    .filter(r => r.gpa != null)

  if (!rows.length) return null

  const cumulative = calcCumulativeGPA(rows.map(r => r.gpa))
  const cumCls     = classifyGPA(cumulative)

  const highest = Math.max(...rows.map(r => r.gpa))
  const lowest  = Math.min(...rows.map(r => r.gpa))

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden mt-4">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-50">
  <h2 className="text-sm font-medium text-gray-800">Semester breakdown</h2>
  <div className="flex items-center gap-3">
    <button
      onClick={() => exportGPAReportToPDF(rows)}
      className="text-xs text-kca-gold hover:text-kca-navy font-medium transition"
    >
      Download PDF
    </button>
    <button
      onClick={() => { if (confirm('Reset all semester data?')) onReset() }}
      className="text-xs text-gray-400 hover:text-red-500 transition"
    >
      Reset all
    </button>
  </div>
</div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-50">
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-400">Semester</th>
              <th className="px-4 py-2 text-right text-xs font-medium text-gray-400">GPA</th>
              <th className="px-4 py-2 text-right text-xs font-medium text-gray-400">Classification</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r => {
              const cls = classifyGPA(r.gpa)
              return (
                <tr key={r.id} className="border-b border-gray-50 last:border-0">
                  <td className="px-4 py-2.5 text-gray-700">{r.label}</td>
                  <td className={`px-4 py-2.5 text-right font-medium tabular-nums ${
                    r.gpa === highest ? 'text-green-600' : r.gpa === lowest ? 'text-red-500' : 'text-gray-800'
                  }`}>
                    {r.gpa.toFixed(2)}
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${CLASS_COLORS[cls.color]}`}>
                      {cls.label}
                    </span>
                  </td>
                </tr>
              )
            })}

            {/* Cumulative row */}
            <tr className="bg-kca-navy/5">
              <td className="px-4 py-3 text-kca-navy font-semibold text-sm">Cumulative GPA</td>
              <td className="px-4 py-3 text-right text-kca-navy font-bold tabular-nums text-sm">
                {cumulative?.toFixed(2) ?? '—'}
              </td>
              <td className="px-4 py-3 text-right">
                {cumCls && (
                  <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${CLASS_COLORS[cumCls.color]}`}>
                    {cumCls.label}
                  </span>
                )}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 divide-x divide-gray-100 border-t border-gray-100 text-center text-xs">
        <div className="py-2.5">
          <p className="text-gray-400">Semesters</p>
          <p className="font-semibold text-gray-700 mt-0.5">{rows.length}/8</p>
        </div>
        <div className="py-2.5">
          <p className="text-gray-400">Highest</p>
          <p className="font-semibold text-green-600 mt-0.5">{highest.toFixed(2)}</p>
        </div>
        <div className="py-2.5">
          <p className="text-gray-400">Lowest</p>
          <p className="font-semibold text-red-500 mt-0.5">{lowest.toFixed(2)}</p>
        </div>
      </div>
    </div>
  )
}
