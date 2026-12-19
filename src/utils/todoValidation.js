export const MAX_TODO_LENGTH = 100

/**
 * Чистая функция валидации названия задачи.
 * Возвращает текст ошибки или пустую строку, если всё в порядке.
 */
export function validateTodoTitle(rawValue) {
  const trimmed = rawValue.trim()

  if (!trimmed) {
    return 'Название задачи не может быть пустым'
  }

  if (rawValue.length > MAX_TODO_LENGTH) {
    return `Максимальная длина — ${MAX_TODO_LENGTH} символов (сейчас ${rawValue.length})`
  }

  return ''
}
