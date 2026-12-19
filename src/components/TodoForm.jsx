import { useRef, useState } from 'react'
import { MAX_TODO_LENGTH, validateTodoTitle } from '../utils/todoValidation'

function TodoForm({ onAdd }) {
  const [text, setText] = useState('')
  const [touched, setTouched] = useState(false)
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const inputRef = useRef(null)

  const error = validateTodoTitle(text)
  const isTooLong = text.length > MAX_TODO_LENGTH
  // Мягкий лимит: ошибку длины показываем сразу, пустоту — только после blur/submit
  const isNearLimit = text.length >= MAX_TODO_LENGTH - 15 && !isTooLong
  const showError = Boolean(error) && (isTooLong || touched || hasSubmitted)
  const describedBy = showError
    ? 'todo-form-error todo-form-counter'
    : 'todo-form-counter'

  const handleSubmit = (event) => {
    event.preventDefault()

    if (error) {
      setHasSubmitted(true)
      inputRef.current?.focus()
      return
    }

    onAdd(text.trim())
    setText('')
    setTouched(false)
    setHasSubmitted(false)
  }

  return (
    <form className="todo-form-wrapper" onSubmit={handleSubmit} noValidate>
      <div className="todo-form-row">
        <input
          ref={inputRef}
          className={`todo-input${showError ? ' is-invalid' : ''}`}
          type="text"
          value={text}
          onChange={(event) => setText(event.target.value)}
          onBlur={() => setTouched(true)}
          placeholder="Что нужно сделать?"
          aria-label="Текст новой задачи"
          aria-invalid={showError}
          aria-describedby={describedBy}
        />

        <button className="btn" type="submit" disabled={isTooLong}>
          Добавить
        </button>
      </div>

      <div className="todo-form-meta">
        {showError ? (
          <p className="form-error" id="todo-form-error" role="alert">
            {error}
          </p>
        ) : (
          <span className="form-hint">
            Не более {MAX_TODO_LENGTH} символов
          </span>
        )}

        <span
          className={`char-counter${isNearLimit ? ' is-near' : ''}${
            isTooLong ? ' is-over' : ''
          }`}
          id="todo-form-counter"
        >
          {text.length} / {MAX_TODO_LENGTH}
        </span>
      </div>
    </form>
  )
}

export default TodoForm
