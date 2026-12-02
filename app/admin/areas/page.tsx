'use client'

import { useState, useEffect } from 'react'
import { adminGetAreas, adminCreateArea, adminUpdateArea, adminDeleteArea } from '@/lib/api'
import { MapPin, Plus, Trash2, Edit2, Loader2, Save, X, ToggleLeft, ToggleRight } from 'lucide-react'

interface AreaRow {
  _id: string
  name: string
  city: string
  deliveryCharge: number
  isActive: boolean
  order: number
}

const KARACHI_AREAS = [
  'Saddar', 'M.A. Jinnah Road', 'Tariq Road', 'Zaibunissa Street (Elphinstone)',
  'Bolton Market', 'Jodia Bazar',
  'DHA Phase 1', 'DHA Phase 2', 'DHA Phase 3', 'DHA Phase 4', 'DHA Phase 5',
  'DHA Phase 6', 'DHA Phase 7', 'DHA Phase 8',
  'Clifton Block 1', 'Clifton Block 2', 'Clifton Block 3', 'Clifton Block 4',
  'Clifton Block 5', 'Clifton Block 6', 'Clifton Block 7', 'Clifton Block 8', 'Clifton Block 9',
  'Bath Island', 'Boat Basin',
  'Gulshan-e-Iqbal Block 1', 'Gulshan-e-Iqbal Block 2', 'Gulshan-e-Iqbal Block 3',
  'Gulshan-e-Iqbal Block 4', 'Gulshan-e-Iqbal Block 5', 'Gulshan-e-Iqbal Block 6',
  'Gulshan-e-Iqbal Block 7', 'Gulshan-e-Iqbal Block 10A', 'Gulshan-e-Iqbal Block 13', 'Gulshan-e-Iqbal Block 14',
  'Gulistan-e-Jauhar Block 1', 'Gulistan-e-Jauhar Block 2', 'Gulistan-e-Jauhar Block 3',
  'Gulistan-e-Jauhar Block 4', 'Gulistan-e-Jauhar Block 5', 'Gulistan-e-Jauhar Block 6',
  'Gulistan-e-Jauhar Block 7', 'Gulistan-e-Jauhar Block 8', 'Gulistan-e-Jauhar Block 10',
  'Gulistan-e-Jauhar Block 11', 'Gulistan-e-Jauhar Block 12', 'Gulistan-e-Jauhar Block 13',
  'Gulistan-e-Jauhar Block 14', 'Gulistan-e-Jauhar Block 15', 'Gulistan-e-Jauhar Block 16',
  'Gulistan-e-Jauhar Block 17', 'Gulistan-e-Jauhar Block 18', 'Gulistan-e-Jauhar Block 19',
  'PECHS Block A', 'PECHS Block B', 'PECHS Block C', 'PECHS Block D', 'PECHS Block E',
  'PECHS Block F', 'PECHS Block G', 'Bahadurabad', 'Nursery', 'KDA Officers Society',
  'North Nazimabad Block A', 'North Nazimabad Block B', 'North Nazimabad Block C',
  'North Nazimabad Block D', 'North Nazimabad Block E', 'North Nazimabad Block F',
  'North Nazimabad Block H', 'North Nazimabad Block J', 'North Nazimabad Block K',
  'North Nazimabad Block L', 'North Nazimabad Block N', 'North Nazimabad Block P',
  'North Nazimabad Block Q', 'Liaquatabad',
  'Federal B. Area Block 1', 'Federal B. Area Block 2', 'Federal B. Area Block 3',
  'Federal B. Area Block 4', 'Federal B. Area Block 5', 'Federal B. Area Block 6',
  'Federal B. Area Block 7', 'Federal B. Area Block 8', 'Federal B. Area Block 9',
  'Federal B. Area Block 10', 'Federal B. Area Block 11', 'Federal B. Area Block 12',
  'Federal B. Area Block 13', 'Federal B. Area Block 14', 'Federal B. Area Block 15',
  'Federal B. Area Block 16', 'Federal B. Area Block 17', 'Federal B. Area Block 18',
  'Federal B. Area Block 19', 'Federal B. Area Block 20',
  'Surjani Town Sector 4', 'Surjani Town Sector 5', 'Surjani Town Sector 6',
  'Surjani Town Sector 7', 'Surjani Town Sector 7-A',
  'Nazimabad Block 1', 'Nazimabad Block 2', 'Nazimabad Block 3', 'Nazimabad Block 4', 'Nazimabad Block 5',
  'Malir Colony', 'Malir City', 'Korangi Industrial Area', 'Korangi Township',
  'Landhi Industrial Area', 'Shah Faisal Colony',
  'Orangi Town Sector 5', 'Orangi Town Sector 6', 'Orangi Town Sector 7',
  'Orangi Town Sector 8', 'Orangi Town Sector 9', 'Orangi Town Sector 10',
  'Orangi Town Sector 11', 'Orangi Town Sector 12', 'Baldia Town',
  'Keamari', 'Garden', 'Lyari', 'Ranchore Line',
  'Scheme 33', 'Scheme 36', 'Karachi University Road', 'Buffer Zone', 'New Karachi',
  'Near Dolmen Mall Clifton', 'Near Dolmen Mall Tariq Road', 'Near Dolmen Mall Hyderi',
  'Near Lucky One Mall', 'Near Ocean Mall', 'Near Forum Mall', 'Near Millennium Mall', 'Near Atrium Mall',
]

export default function AdminAreasPage() {
  const [areas, setAreas]     = useState<AreaRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')

  // Add form
  const [showAdd, setShowAdd] = useState(false)
  const [newAreaSelect, setNewAreaSelect] = useState('') // dropdown value ('' | 'CUSTOM' | area name)
  const [newName, setNewName] = useState('') // actual value that gets submitted
  const [newCity, setNewCity] = useState('Karachi')
  const [newCharge, setNewCharge] = useState('300')
  const [saving, setSaving] = useState(false)

  // Inline edit
  const [editId, setEditId] = useState<string | null>(null)
  const [editCharge, setEditCharge] = useState('')
  const [editName, setEditName] = useState('')

  async function load() {
    try {
      setLoading(true)
      const data = await adminGetAreas()
      setAreas(data)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => { load() }, [])

  // Areas jo already list mein add ho chuke hain unhe dropdown se hata do (duplicate se bachne ke liye)
  const existingNames = new Set(areas.map(a => a.name.trim().toLowerCase()))
  const availableAreas = KARACHI_AREAS.filter(a => !existingNames.has(a.toLowerCase()))

  function handleAreaSelectChange(value: string) {
    setNewAreaSelect(value)
    if (value === 'CUSTOM') {
      setNewName('')
    } else {
      setNewName(value)
    }
  }

  function resetAddForm() {
    setNewAreaSelect('')
    setNewName('')
    setNewCity('Karachi')
    setNewCharge('300')
    setShowAdd(false)
  }

  async function handleAdd() {
    if (!newName.trim()) { setError('Area ka naam likho ya select karo'); return }
    if (!newCharge || Number(newCharge) < 0) { setError('Valid delivery charge likho'); return }
    try {
      setSaving(true); setError('')
      await adminCreateArea({ name: newName.trim(), city: newCity.trim(), deliveryCharge: Number(newCharge) })
      resetAddForm()
      load()
    } catch (e: any) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  function startEdit(area: AreaRow) {
    setEditId(area._id)
    setEditName(area.name)
    setEditCharge(String(area.deliveryCharge))
  }

  async function saveEdit(id: string) {
    try {
      await adminUpdateArea(id, { name: editName.trim(), deliveryCharge: Number(editCharge) })
      setAreas(prev => prev.map(a => a._id === id ? { ...a, name: editName.trim(), deliveryCharge: Number(editCharge) } : a))
      setEditId(null)
    } catch (e: any) {
      setError(e.message)
    }
  }

  async function toggleActive(area: AreaRow) {
    try {
      await adminUpdateArea(area._id, { isActive: !area.isActive })
      setAreas(prev => prev.map(a => a._id === area._id ? { ...a, isActive: !a.isActive } : a))
    } catch (e: any) {
      setError(e.message)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Yeh area delete karna chahte ho?')) return
    try {
      await adminDeleteArea(id)
      setAreas(prev => prev.filter(a => a._id !== id))
    } catch (e: any) {
      setError(e.message)
    }
  }

  return (
    <div className="p-4 md:p-8">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Delivery Areas</h1>
          <p className="text-gray-500 text-sm mt-0.5">Area-wise delivery charges set karo</p>
        </div>
        <button
          onClick={() => setShowAdd(p => !p)}
          className="flex items-center gap-2 bg-[#002440] hover:bg-[#001828] text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors"
        >
          <Plus size={15} /> Naya Area
        </button>
      </div>

      {error && (
        <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
          {error}
        </div>
      )}

      {showAdd && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 mb-5">
          <p className="text-sm font-bold text-gray-700 mb-3">Naya Delivery Area</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={newAreaSelect}
              onChange={e => handleAreaSelectChange(e.target.value)}
              className="px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#002440] bg-white"
            >
              <option value="" disabled>Area select karein</option>
              {availableAreas.map(area => (
                <option key={area} value={area}>{area}</option>
              ))}
              <option value="CUSTOM">+ List mein nahi hai (Custom likhein)</option>
            </select>
            <input
              value={newCity} onChange={e => setNewCity(e.target.value)}
              placeholder="City"
              className="px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#002440]"
            />
            <input
              type="number" value={newCharge} onChange={e => setNewCharge(e.target.value)}
              placeholder="Delivery charge (Rs.)"
              className="px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#002440]"
            />
          </div>

          {newAreaSelect === 'CUSTOM' && (
            <div className="mt-3">
              <input
                autoFocus
                value={newName}
                onChange={e => setNewName(e.target.value)}
                placeholder="Custom area ka naam likhein (e.g. DHA Phase 6)"
                className="w-full px-3 py-2.5 border border-[#002440] rounded-lg text-sm focus:outline-none"
              />
            </div>
          )}

          <div className="flex gap-2 mt-3">
            <button
              onClick={handleAdd} disabled={saving}
              className="flex items-center gap-2 bg-[#002440] hover:bg-[#001828] disabled:opacity-60 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
            >
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} Save
            </button>
            <button onClick={resetAddForm} className="text-sm text-gray-500 px-3 py-2">Cancel</button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 flex items-center justify-center text-gray-400">
            <Loader2 size={26} className="animate-spin mr-3" /> Loading...
          </div>
        ) : areas.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            <MapPin size={40} className="mx-auto mb-3 opacity-20" /> Koi area add nahi hua abhi
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['Area', 'City', 'Delivery Charge', 'Status', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {areas.map(area => (
                <tr key={area._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    {editId === area._id ? (
                      <input value={editName} onChange={e => setEditName(e.target.value)}
                        className="px-2 py-1 border border-[#002440] rounded-lg text-sm w-full" />
                    ) : (
                      <span className="font-semibold text-sm text-gray-800">{area.name}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">{area.city}</td>
                  <td className="px-4 py-3">
                    {editId === area._id ? (
                      <input type="number" value={editCharge} onChange={e => setEditCharge(e.target.value)}
                        className="px-2 py-1 border border-[#002440] rounded-lg text-sm w-24" />
                    ) : (
                      <span className="font-bold text-[#002440] text-sm">Rs.{area.deliveryCharge.toLocaleString()}</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggleActive(area)} className="flex items-center gap-1.5 text-xs font-semibold">
                      {area.isActive
                        ? <><ToggleRight size={22} className="text-green-500" /> <span className="text-green-600">Active</span></>
                        : <><ToggleLeft size={22} className="text-gray-300" /> <span className="text-gray-400">Off</span></>}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      {editId === area._id ? (
                        <>
                          <button onClick={() => saveEdit(area._id)} className="p-1.5 hover:bg-green-50 rounded-lg text-green-600">
                            <Save size={15} />
                          </button>
                          <button onClick={() => setEditId(null)} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400">
                            <X size={15} />
                          </button>
                        </>
                      ) : (
                        <>
                          <button onClick={() => startEdit(area)} className="p-1.5 hover:bg-blue-50 rounded-lg text-blue-500">
                            <Edit2 size={14} />
                          </button>
                          <button onClick={() => handleDelete(area._id)} className="p-1.5 hover:bg-red-50 rounded-lg text-red-400">
                            <Trash2 size={14} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}