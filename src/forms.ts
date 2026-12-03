export const maxIdea = 2000
export function validateIdea(value: string) {
  const length = Array.from(value.trim()).length
  if (length < 10) return 'Describe your idea in at least 10 characters.'
  if (length > maxIdea) return 'Shorten your idea to 2,000 characters or fewer.'
  return ''
}

export interface Registration {
  name: string
  email: string
  age: string
  password: string
  confirm: string
  acknowledged: boolean
}

export type RegistrationErrors = Partial<Record<keyof Registration, string>>
export function validateRegistration(values: Registration): RegistrationErrors {
  const errors: RegistrationErrors = {}
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(values.email.trim())) errors.email = 'Enter an email address like you@example.com.'
  if (!['minor', 'adult'].includes(values.age)) errors.age = 'Choose your age range.'
  if (Array.from(values.password).length < 8) errors.password = 'Use at least 8 characters.'
  if (!values.confirm || values.confirm !== values.password) errors.confirm = 'Enter the same password again.'
  if (!values.acknowledged) errors.acknowledged = 'Confirm that you understand how demo registration works.'
  return errors
}

type DraftKey = 'game-idea' | 'remix'
export function readDraft(key: DraftKey) {
  try {
    return sessionStorage.getItem(key) ?? ''
  } catch {
    return ''
  }
}
export function writeDraft(key: DraftKey, value: string) {
  try {
    if (value) sessionStorage.setItem(key, value)
    else sessionStorage.removeItem(key)
    return true
  } catch {
    return false
  }
}
