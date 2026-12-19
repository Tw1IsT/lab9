import { useRef } from 'react'

function TodoSearch({ value, onChange, onClear, isSearching }) {
  const inputRef = useRef(null)

  const handleClear = () => {
    onClear()
    // Возвращаем фокус в поле, чтобы можно было сразу печатать снова
    inputRef.current?.focus()
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Escape' && value !== '') {
      handleClear()
    }
  }

  return (
    <div className="todo-search">
      <div className="todo-search-field">
        <input
          ref={inputRef}
          className="todo-search-input"
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Поиск по задачам..."
          aria-label="Поиск по задачам"
        />

        {isSearching && (
          <span className="search-status" aria-live="polite">
            Поиск...
          </span>
        )}
      </div>

      {value !== '' && (
        <button
          type="button"
          className="btn btn-small btn-ghost"
          onClick={handleClear}
        >
          Очистить
        </button>
      )}
    </div>
  )
}

export default TodoSearch
