import { useEffect, useMemo, useState } from 'react'
import TodoForm from './components/TodoForm'
import TodoFilters from './components/TodoFilters'
import TodoList from './components/TodoList'
import TodoSearch from './components/TodoSearch'
import { useDebounce } from './hooks/useDebounce'
import { searchTodos, STORAGE_KEY } from './api/todosApi'
import './App.css'

const createTodoId = () =>
  typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`

function App() {
  // Ленивая инициализация + защита от битого JSON в localStorage
  const [todos, setTodos] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      const parsed = saved ? JSON.parse(saved) : []
      return Array.isArray(parsed) ? parsed : []
    } catch (error) {
      console.error('[App] Не удалось прочитать задачи из localStorage', error)
      return []
    }
  })

  const [filter, setFilter] = useState('all')

  // Поиск: значение в поле обновляется мгновенно, запрос — только после паузы
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState(null)
  const [isSearching, setIsSearching] = useState(false)
  const [searchError, setSearchError] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
    } catch (error) {
      console.error('[App] Не удалось сохранить задачи', error)
    }
  }, [todos])

  const addTodo = (text) =>
    setTodos((prev) => [
      ...prev,
      { id: createTodoId(), text, completed: false },
    ])

  const toggleTodo = (id) =>
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo,
      ),
    )

  const deleteTodo = (id) =>
    setTodos((prev) => prev.filter((todo) => todo.id !== id))

  const editTodo = (id, text) =>
    setTodos((prev) =>
      prev.map((todo) => (todo.id === id ? { ...todo, text } : todo)),
    )

  const clearCompleted = () =>
    setTodos((prev) => prev.filter((todo) => !todo.completed))

  const trimmedQuery = searchQuery.trim()
  const debouncedQuery = useDebounce(trimmedQuery, 300)
  const isSearchActive = Boolean(trimmedQuery) && Boolean(debouncedQuery)

  // Запрос к mock-API с отменой устаревшего запроса
  useEffect(() => {
    if (!debouncedQuery) {
      setSearchResults(null)
      setIsSearching(false)
      setSearchError('')
      return undefined
    }

    const controller = new AbortController()
    setIsSearching(true)
    setSearchError('')

    searchTodos(debouncedQuery, { signal: controller.signal })
      .then((matched) => {
        setSearchResults(matched)
        setIsSearching(false)
      })
      .catch((error) => {
        // Отменённый запрос — это не ошибка, просто игнорируем
        if (error.name === 'AbortError') return
        setSearchError(error.message || 'Не удалось выполнить поиск задач')
        setIsSearching(false)
      })

    return () => controller.abort()
  }, [debouncedQuery])

  // Синхронизация результатов поиска с актуальным массивом задач по id
  const visibleBaseTodos = useMemo(() => {
    if (!isSearchActive || searchResults === null) return todos

    const todosById = new Map(todos.map((todo) => [todo.id, todo]))
    return searchResults.map((item) => todosById.get(item.id)).filter(Boolean)
  }, [isSearchActive, searchResults, todos])

  const filteredTodos = useMemo(() => {
    return visibleBaseTodos.filter((todo) => {
      if (filter === 'active') return !todo.completed
      if (filter === 'completed') return todo.completed
      return true
    })
  }, [visibleBaseTodos, filter])

  const activeCount = todos.filter((todo) => !todo.completed).length
  const completedCount = todos.length - activeCount

  const handleClearSearch = () => setSearchQuery('')

  return (
    <main className="app">
      <header className="app-header">
        <h1>Мои задачи</h1>
        <p className="app-subtitle">
          Осталось выполнить: {activeCount} из {todos.length}
        </p>
      </header>

      <TodoForm onAdd={addTodo} />

      <TodoSearch
        value={searchQuery}
        onChange={setSearchQuery}
        onClear={handleClearSearch}
        isSearching={isSearching}
      />

      <TodoFilters
        filter={filter}
        onChange={setFilter}
        completedCount={completedCount}
        onClearCompleted={clearCompleted}
      />

      <TodoList
        todos={filteredTodos}
        totalCount={todos.length}
        filter={filter}
        isSearchActive={isSearchActive}
        searchError={searchError}
        onToggle={toggleTodo}
        onDelete={deleteTodo}
        onEdit={editTodo}
      />
    </main>
  )
}

export default App
