import { useEffect, useRef, useState } from 'react'
import { MAX_TODO_LENGTH, validateTodoTitle } from '../utils/todoValidation'

function TodoItem({ todo, onToggle, onDelete, onEdit }) {
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(todo.text)
  const [editError, setEditError] = useState('')
  const editRef = useRef(null)

  useEffect(() => {
    if (isEditing) {
      editRef.current?.focus()
      editRef.current?.select()
    }
  }, [isEditing])

  const startEditing = () => {
    setDraft(todo.text)
    setEditError('')
    setIsEditing(true)
  }

  const cancelEditing = () => {
    setIsEditing(false)
    setEditError('')
    setDraft(todo.text)
  }

  const saveEditing = () => {
    const error = validateTodoTitle(draft)

    if (error) {
      setEditError(error)
      editRef.current?.focus()
      return
    }

    onEdit(todo.id, draft.trim())
    setIsEditing(false)
    setEditError('')
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Enter') saveEditing()
    if (event.key === 'Escape') cancelEditing()
  }

  const errorId = `todo-edit-error-${todo.id}`

  return (
    <li className={`todo-item${todo.completed ? ' is-completed' : ''}`}>
      <input
        className="todo-checkbox"
        type="checkbox"
        checked={todo.completed}
        onChange={() => onToggle(todo.id)}
        aria-label={`Отметить задачу «${todo.text}»`}
      />

      {isEditing ? (
        <div className="todo-edit">
          <input
            ref={editRef}
            className={`todo-edit-input${editError ? ' is-invalid' : ''}`}
            type="text"
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value)
              setEditError('')
            }}
            onKeyDown={handleKeyDown}
            aria-label="Новый текст задачи"
            aria-invalid={Boolean(editError)}
            aria-describedby={editError ? errorId : undefined}
          />

          {editError && (
            <p className="form-error" id={errorId} role="alert">
              {editError}
            </p>
          )}

          <div className="todo-edit-actions">
            <button
              type="button"
              className="btn btn-small"
              onClick={saveEditing}
              disabled={draft.length > MAX_TODO_LENGTH}
            >
              Сохранить
            </button>
            <button
              type="button"
              className="btn btn-small btn-ghost"
              onClick={cancelEditing}
            >
              Отмена
            </button>
          </div>
        </div>
      ) : (
        <>
          <span
            className="todo-text"
            title="Двойной клик — редактировать"
            onDoubleClick={startEditing}
          >
            {todo.text}
          </span>

          <button
            type="button"
            className="btn-icon"
            onClick={() => onDelete(todo.id)}
            aria-label={`Удалить задачу «${todo.text}»`}
          >
            ×
          </button>
        </>
      )}
    </li>
  )
}

export default TodoItem
