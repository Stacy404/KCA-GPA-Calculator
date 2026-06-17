import { useState, useEffect } from 'react'
import { markToPoints, GRADE_TABLE, CLASS_COLORS, classifyGPA } from '../lib/grading'

export default function SemesterCard({ semester, data, onSaveGPA, onSaveUnits, onDelete, saving }) {
  const [mode,         setMode]         = useState('direct')   // 'direct' | 'units'
  const [directInput,  setDirectInput]  = useState('')
  const [units,        setUnits]        = useState([{ name: '', mark: '', credits: 3 }])
  const [dirty,        setDirty]        = useState(false)

  // Sync incoming data → local state
  useEffect(() => {
    if (data.directGPA != null) {
      setMode('direct')
      setDirectInput(data.directGPA.toFixed(2))
      setDirty(false)
    } else if (data.units.length) {
      setMode('units')
      setUnits(data.units.map(u => ({ name: u.name, mark: u.mark, credits: u.credits })))
      setDirty(false)
    } else {
      setDirectInput('')
      setUnits([{ name: '', mark: '', credits: 3 }])
      setDirty(false)
    }
  }, [data])

  // ── Direct GPA handlers ───────────────────────────────────────
  function handleDirectChange(e) {
    setDirectInput(e.target.value)
    setDirty(true)
  }

  function handleDirectSave() {
    const v = parseFloat(directInput)
    if (isNaN(v) || v < 0 || v > 4) return
    onSaveGPA(semester.id, v)
    setDirty(false)
  }

  // ── Unit mark handlers ────────────────────────────────────────
  function updateUnit(idx, field, value) {
    setUnits(prev => prev.map((u, i) => i === idx ? { ...u, [field]: value } : u))
    setDirty(true)
  }

  function addUnit() {
    setUnits(prev => [...prev, { name: '', mark: '', credits: 3 }])
  }

  function removeUnit(idx) {
    setUnits(prev => prev.filter((_, i) => i !== idx))
    setDirty(true)
  }

  function handleUnitsSave() {
    onSaveUnits(semester.id, units)
    setDirty(false)
  }

  // ── Mode switch ───────────────────────────────────────────────
  function switchToUnits() {
    setMode('units')
    setDirectInput('')
    if (!units.length) setUnits([{ name: '', mark: '', credits: 3 }])
    setDirty(false)
  }

  function switchToDirect() {
    setMode('direct')
    setDirty(false)
  }

  const gpa = data.computedGPA
  const cls = gpa != null ? classifyGPA(gpa) : null

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-50">
        <span className="text-sm font-medium text-gray-800">{semester.label}</span>
        <div className="flex items-center gap-2">
          {gpa != null && (
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${CLASS_COLORS[cls.color]}`}>
              {gpa.toFixed(2)}
            </span>
          )}
          {gpa != null && (
            <button
              onClick={() => onDelete(semester.id)}
              className="text-gray-300 hover:text-red-400 transition text-xs"
              title="Clear this semester"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Mode tabs */}
      <div className="flex border-b border-gray-50 text-xs">
        <button
          onClick={switchToDirect}
          className={`flex-1 py-2 font-medium transition-colors ${
            mode === 'direct' ? 'text-kca-navy border-b-2 border-kca-gold' : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          LMS GPA
        </button>
        <button
          onClick={switchToUnits}
          className={`flex-1 py-2 font-medium transition-colors ${
            mode === 'units' ? 'text-kca-navy border-b-2 border-kca-gold' : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          Unit marks
        </button>
      </div>

      <div className="px-4 py-3">
        {mode === 'direct' ? (
          <DirectMode
            value={directInput}
            onChange={handleDirectChange}
            onSave={handleDirectSave}
            dirty={dirty}
            saving={saving}
          />
        ) : (
          <UnitsMode
            units={units}
            onUpdate={updateUnit}
            onAdd={addUnit}
            onRemove={removeUnit}
            onSave={handleUnitsSave}
            dirty={dirty}
            saving={saving}
          />
        )}
      </div>
    </div>
  )
}

function DirectMode({ value, onChange, onSave, dirty, saving }) {
  return (
    <div className="space-y-2">
      <label className="text-xs text-gray-500">Semester GPA from LMS (0.00 – 4.00)</label>
      <div className="flex gap-2">
        <input
          type="number"
          min="0" max="4" step="0.01"
          value={value}
          onChange={onChange}
          placeholder="e.g. 3.50"
          className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-kca-navy/20 focus:border-kca-navy transition"
        />
        {dirty && (
          <button
            onClick={onSave}
            disabled={saving}
            className="px-3 py-2 bg-kca-navy text-white text-sm rounded-lg hover:bg-opacity-90 transition disabled:opacity-50"
          >
            {saving ? '…' : 'Save'}
          </button>
        )}
      </div>
      <p className="text-xs text-gray-400">Copy directly from your KCA LMS portal</p>
    </div>
  )
}

function UnitsMode({ units, onUpdate, onAdd, onRemove, onSave, dirty, saving }) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-12 gap-1 text-xs text-gray-400 px-1">
        <span className="col-span-5">Unit name</span>
        <span className="col-span-3 text-center">Mark /100</span>
        <span className="col-span-2 text-center">Cr</span>
        <span className="col-span-2 text-center">Pts</span>
      </div>

      {units.map((u, i) => {
        const row = u.mark !== '' ? markToPoints(u.mark) : null
        return (
          <div key={i} className="grid grid-cols-12 gap-1 items-center">
            <input
              className="col-span-5 px-2 py-1.5 text-xs border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-kca-navy/20"
              placeholder="Unit name"
              value={u.name}
              onChange={e => onUpdate(i, 'name', e.target.value)}
            />
            <input
              type="number" min="0" max="100" step="1"
              className="col-span-3 px-2 py-1.5 text-xs border border-gray-200 rounded-md text-center focus:outline-none focus:ring-1 focus:ring-kca-navy/20"
              placeholder="0–100"
              value={u.mark}
              onChange={e => onUpdate(i, 'mark', e.target.value)}
            />
            <input
              type="number" min="1" max="6" step="1"
              className="col-span-2 px-1 py-1.5 text-xs border border-gray-200 rounded-md text-center focus:outline-none focus:ring-1 focus:ring-kca-navy/20"
              value={u.credits}
              onChange={e => onUpdate(i, 'credits', parseInt(e.target.value) || 3)}
            />
            <div className="col-span-2 flex items-center justify-between">
              <span className={`text-xs font-medium ${row ? 'text-kca-navy' : 'text-gray-300'}`}>
                {row ? row.pts.toFixed(1) : '—'}
              </span>
              {units.length > 1 && (
                <button onClick={() => onRemove(i)} className="text-gray-300 hover:text-red-400 text-xs ml-1">✕</button>
              )}
            </div>
          </div>
        )
      })}

      <div className="flex items-center justify-between pt-1">
        <button
          onClick={onAdd}
          className="text-xs text-kca-gold hover:text-kca-navy transition font-medium"
        >
          + Add unit
        </button>
        {dirty && (
          <button
            onClick={onSave}
            disabled={saving}
            className="px-3 py-1.5 bg-kca-navy text-white text-xs rounded-lg hover:bg-opacity-90 transition disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Save units'}
          </button>
        )}
      </div>

      {/* Grade reference */}
      <details className="mt-1">
        <summary className="text-xs text-gray-400 cursor-pointer hover:text-gray-600">Grade scale reference</summary>
        <div className="mt-2 grid grid-cols-3 gap-1 text-xs">
          {GRADE_TABLE.map(r => (
            <div key={r.grade} className="flex justify-between bg-gray-50 rounded px-2 py-1">
              <span className="text-gray-500">{r.grade}</span>
              <span className="text-gray-700 font-medium">{r.pts.toFixed(1)}</span>
            </div>
          ))}
        </div>
      </details>
    </div>
  )
}
