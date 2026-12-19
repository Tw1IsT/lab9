# ЛР9 — Валидация формы и debounce-поиск (доработка ЛР8)

Проект развивает ToDo-лист из ЛР8: добавлены клиентская валидация с
доступностью (a11y), переиспользуемый хук `useDebounce` и асинхронный поиск
с защитой от состояния гонки через `AbortController`.

## Что добавлено по сравнению с ЛР8

- `src/utils/todoValidation.js` — `MAX_TODO_LENGTH` и `validateTodoTitle()`,
  общая валидация для формы создания и inline-редактирования.
- `src/hooks/useDebounce.js` — задержка значения 300 мс с отменой таймера.
- `src/api/todosApi.js` — mock-API `searchTodos` с задержкой 250 мс,
  поддержкой `AbortSignal` и чтением задач из `localStorage`.
- `src/components/TodoSearch.jsx` — поле поиска, статус «Поиск...»,
  кнопка «Очистить», сброс по Escape, возврат фокуса.
- `TodoForm` — мягкий лимит 100 символов, счётчик, `touched` / `hasSubmitted`,
  `noValidate`, `aria-invalid`, `aria-describedby`, `role="alert"`.
- `TodoItem` — валидация inline-редактирования.
- `TodoList` — ошибка поиска и пустой результат запроса.
- `App.jsx` — `searchQuery` → `useDebounce` → запрос в `useEffect`,
  синхронизация результатов с `todos` через `Map` + `useMemo`.

## Структура

```
todo-app/src/
├── api/todosApi.js
├── hooks/useDebounce.js
├── utils/todoValidation.js
├── components/
│   ├── TodoSearch.jsx
│   ├── TodoForm.jsx
│   ├── TodoFilters.jsx
│   ├── TodoList.jsx
│   └── TodoItem.jsx
├── App.jsx
├── App.css
├── index.css
└── main.jsx
```

## Запуск

```bash
npm install
npm run dev
npm run lint
npm run build
```

## Проверка по чек-листу

1. Пустая строка или одни пробелы → ошибка, задача не создаётся.
2. Больше 100 символов → ошибка сразу, кнопка «Добавить» заблокирована.
3. После создания задачи поле, ошибка и счётчик сбрасываются.
4. Быстрый ввод в поиск → в Console ровно один `[API] searchTodos(...)`
   через 300 мс.
5. Пробелы в конце поисковой строки не вызывают новый запрос (`trim`).
6. Быстрая смена запроса → старый ответ не перезаписывает список
   (`AbortController` в cleanup).
