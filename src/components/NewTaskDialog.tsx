import { useEffect, useRef, useState } from 'react'
import type { SubmitEvent } from 'react'
import { PRIORITIES, PRIORITY_LABELS, UNASSIGNED_LABEL } from '../domain/labels.ts'
import { validateNewTask } from '../domain/newTask.ts'
import type { NewTask, NewTaskErrors } from '../domain/newTask.ts'
import type { Priority, User } from '../domain/types.ts'
import styles from './NewTaskDialog.module.css'

type Props = {
  users: User[]
  today: string
  onCreate: (task: NewTask) => void
  onClose: () => void
}

export function NewTaskDialog({ users, today, onCreate, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [errors, setErrors] = useState<NewTaskErrors>({})

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const task = readForm(form)
    const foundErrors = validateNewTask(task, today)

    // Browsers report a half-typed date as empty; do not treat it as "no due date".
    const dueDateInput = form.elements.namedItem('dueDate') as HTMLInputElement
    if (dueDateInput.validity.badInput) {
      foundErrors.dueDate =
        'The date is incomplete. Fill in day, month and year, or clear the field.'
    }

    setErrors(foundErrors)
    const firstInvalid = (['title', 'dueDate', 'subtasks'] as const).find(
      (name) => foundErrors[name],
    )
    if (firstInvalid) {
      ;(form.elements.namedItem(firstInvalid) as HTMLInputElement).focus()
      return
    }

    onCreate(task)
    dialogRef.current?.close()
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="new-task-heading"
      onClose={onClose}
    >
      <form className={styles.form} noValidate onSubmit={handleSubmit}>
        <h2 id="new-task-heading">New task</h2>

        <div className="field">
          <label htmlFor="title">Title</label>
          <input
            id="title"
            name="title"
            autoComplete="off"
            aria-required="true"
            aria-invalid={errors.title !== undefined}
            aria-describedby="title-error"
          />
          <FieldError id="title-error" message={errors.title} />
        </div>

        <div className={styles.pair}>
          <label className="field">
            Assignee
            <select name="assigneeId">
              <option value="">{UNASSIGNED_LABEL}</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            Priority
            <select name="priority" defaultValue="medium">
              {PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {PRIORITY_LABELS[priority]}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="field">
          <label htmlFor="dueDate">
            Due date <span className={styles.optional}>(optional)</span>
          </label>
          <input
            id="dueDate"
            name="dueDate"
            type="date"
            min={today}
            aria-invalid={errors.dueDate !== undefined}
            aria-describedby="dueDate-error"
          />
          <FieldError id="dueDate-error" message={errors.dueDate} />
        </div>

        <div className="field">
          <label htmlFor="subtasks">
            Subtasks <span className={styles.optional}>(optional, one per line)</span>
          </label>
          <textarea
            id="subtasks"
            name="subtasks"
            rows={3}
            aria-invalid={errors.subtasks !== undefined}
            aria-describedby="subtasks-error"
          />
          <FieldError id="subtasks-error" message={errors.subtasks} />
        </div>

        <div className={styles.actions}>
          <button type="button" className="button" onClick={() => dialogRef.current?.close()}>
            Cancel
          </button>
          <button type="submit" className="button buttonPrimary">
            Add task
          </button>
        </div>
      </form>
    </dialog>
  )
}

function FieldError({ id, message }: { id: string; message: string | undefined }) {
  return (
    <p id={id} className={styles.error}>
      {message}
    </p>
  )
}

function readForm(form: HTMLFormElement): NewTask {
  const data = new FormData(form)
  const assigneeId = String(data.get('assigneeId'))
  const dueDate = String(data.get('dueDate'))
  return {
    title: String(data.get('title')).trim(),
    assigneeId: assigneeId === '' ? null : Number(assigneeId),
    priority: data.get('priority') as Priority,
    dueDate: dueDate === '' ? null : dueDate,
    subtaskTitles: String(data.get('subtasks'))
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line !== ''),
  }
}
