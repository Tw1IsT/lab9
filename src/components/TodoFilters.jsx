const FILTERS = [
  { value: 'all', label: 'Все' },
  { value: 'active', label: 'Активные' },
  { value: 'completed', label: 'Выполненные' },
]

function TodoFilters({ filter, onChange, completedCount, onClearCompleted }) {
  return (
    <div className="todo-filters">
      <div className="todo-filters-group" role="group" aria-label="Фильтр задач">
        {FILTERS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            className={`filter-btn${filter === value ? ' is-active' : ''}`}
            aria-pressed={filter === value}
            onClick={() => onChange(value)}
          >
            {label}
          </button>
        ))}
      </div>

      <button
        type="button"
        className="btn btn-small btn-ghost"
        onClick={onClearCompleted}
        disabled={completedCount === 0}
      >
        Очистить выполненные ({completedCount})
      </button>
    </div>
  )
}

export default TodoFilters
