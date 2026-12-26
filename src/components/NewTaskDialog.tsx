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

/**
 * Tarayıcının <dialog> öğesi: odağı içeride tutmayı, Esc ile kapanmayı ve
 * kapanınca odağı açan düğmeye geri vermeyi kendisi yapar.
 */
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

    // Yarım yazılan tarihi tarayıcı boş değer olarak verir; "tarih yok" sayılmasın.
    const dueDateInput = form.elements.namedItem('dueDate') as HTMLInputElement
    if (dueDateInput.validity.badInput) {
      foundErrors.dueDate = 'Tarih eksik ya da hatalı. Gün, ay ve yılı tamamla ya da alanı boşalt.'
    }

    setErrors(foundErrors)
    const firstInvalid = foundErrors.title ? 'title' : foundErrors.dueDate ? 'dueDate' : null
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
      aria-labelledby="yeni-gorev-basligi"
      onClose={onClose}
    >
      <form className={styles.form} noValidate onSubmit={handleSubmit}>
        <h2 id="yeni-gorev-basligi">Yeni görev</h2>

        <div className="field">
          <label htmlFor="title">Başlık</label>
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
            Atanan kişi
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
            Öncelik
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
            Son tarih <span className={styles.optional}>(isteğe bağlı)</span>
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

        <div className={styles.actions}>
          <button type="button" className="button" onClick={() => dialogRef.current?.close()}>
            Vazgeç
          </button>
          <button type="submit" className="button buttonPrimary">
            Görevi ekle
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
  }
}
