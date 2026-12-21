import { useEffect, useState } from 'react'
import axios from './api'
import './App.css'

const empty = { title: '', description: '', status: 'TODO' }
const STATUSES = ['TODO', 'IN_PROGRESS', 'DONE']

export default function App() {
  const [tasks, setTasks] = useState([])
  const [form, setForm] = useState(empty)
  const [editId, setEditId] = useState(null)
  const [editForm, setEditForm] = useState(empty)

  // READ -> @GetMapping("/api/all")
  const load = () =>
    axios.get('/api/all')
      .then(res => setTasks(res.data))
      .catch(err => console.error('Load failed:', err))

  useEffect(() => { load() }, [])

  // CREATE -> @PostMapping("/api/new")
  const addTask = e => {
    e.preventDefault()
    axios.post('/api/new', form)
      .then(() => {
        setForm(empty)
        load()
      })
      .catch(err => console.error('Add failed:', err))
  }

  // UPDATE -> @PutMapping("/api/{id}")
  const startEdit = t => {
    setEditId(t.id)
    setEditForm(t)
  }

  const saveEdit = () =>
    axios.put(`/api/${editId}`, editForm)
      .then(() => {
        setEditId(null)
        load()
      })
      .catch(err => console.error('Update failed:', err))

  const changeStatus = (task, status) =>
    axios.put(`/api/${task.id}`, { ...task, status })
      .then(load)
      .catch(err => console.error('Status update failed:', err))

  // DELETE -> @DeleteMapping("/api/{id}")
  const deleteTask = id =>
    axios.delete(`/api/${id}`)
      .then(load)
      .catch(err => console.error('Delete failed:', err))

  return (
    <div className="container">
      <h1>TaskFlow</h1>

      <form onSubmit={addTask}>
        <input
          placeholder="Title"
          value={form.title}
          onChange={e => setForm({ ...form, title: e.target.value })}
          required
        />
        <input
          placeholder="Description"
          value={form.description}
          onChange={e => setForm({ ...form, description: e.target.value })}
        />
        <select
          value={form.status}
          onChange={e => setForm({ ...form, status: e.target.value })}
        >
          {STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>
        <button type="submit">Add</button>
      </form>

      {tasks.length === 0 && <p>No tasks yet.</p>}

      <ul>
        {tasks.map(t => (
          <li key={t.id}>
            {editId === t.id ? (
              <>
                <input
                  value={editForm.title}
                  onChange={e => setEditForm({ ...editForm, title: e.target.value })}
                />
                <input
                  value={editForm.description}
                  onChange={e => setEditForm({ ...editForm, description: e.target.value })}
                />
                <select
                  value={editForm.status}
                  onChange={e => setEditForm({ ...editForm, status: e.target.value })}
                >
                  {STATUSES.map(s => <option key={s}>{s}</option>)}
                </select>
                <button onClick={saveEdit}>Save</button>
                <button onClick={() => setEditId(null)}>Cancel</button>
              </>
            ) : (
              <>
                <div>
                  <strong>{t.title}</strong>
                  <p>{t.description}</p>
                </div>
                <select
                  value={t.status}
                  onChange={e => changeStatus(t, e.target.value)}
                >
                  {STATUSES.map(s => <option key={s}>{s}</option>)}
                </select>
                <button onClick={() => startEdit(t)}>Edit</button>
                <button onClick={() => deleteTask(t.id)}>Delete</button>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}