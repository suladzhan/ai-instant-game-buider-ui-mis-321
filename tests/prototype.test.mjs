import assert from 'node:assert/strict'
import test from 'node:test'
import { games, getGame, getResults, readGallery } from '../src/catalog.ts'
import { validateIdea, validateRegistration } from '../src/forms.ts'

const search = entries => readGallery(new URLSearchParams(entries))
const ids = list => list.map(game => game.id)

test('combines game types with OR and other groups with AND', () => {
  const filters = search([['q', 'SPACE'], ['type', 'Arcade / Shooter'], ['type', 'Quiz / Trivia'], ['year', '2026']])
  assert.deepEqual(ids(getResults(filters)), ['relay-overdrive'])
})

test('hides private and unlisted items and ignores unsupported filter values', () => {
  const catalog = [...games, { ...games[0], id: 'private', visibility: 'private' }, { ...games[0], id: 'unlisted', visibility: 'unlisted' }]
  assert.deepEqual(ids(getResults(search([['type', 'unknown'], ['sort', 'invalid']]), catalog)), ids(games))
  assert.equal(getGame('missing'), undefined)
})

test('sorts by newest, popularity and name without reordering the catalog', () => {
  assert.equal(getResults(search([['sort', 'newest']]))[0].id, 'dune-dash')
  assert.equal(getResults(search([['sort', 'popular']]))[0].id, 'cloudroot-peak')
  assert.equal(getResults(search([['sort', 'name']]))[0].id, 'cloudroot-peak')
  assert.equal(games[0].id, 'mosslight-ruins')
})

test('validates trimmed game ideas at both length boundaries with Unicode input', () => {
  assert.ok(validateIdea(' a '.repeat(3)))
  assert.equal(validateIdea('  köprüde koş  '), '')
  assert.equal(validateIdea('🌙'.repeat(2000)), '')
  assert.ok(validateIdea('🌙'.repeat(2001)))
})

test('requires a valid email, age range, password, confirmation and demo acknowledgment', () => {
  const valid = { name: '', email: 'demo@example.com', age: 'minor', password: 'paper-fox', confirm: 'paper-fox', acknowledged: true }
  assert.deepEqual(validateRegistration(valid), {})
  assert.deepEqual(Object.keys(validateRegistration({
    ...valid, email: 'bad', age: '', password: 'short', confirm: 'other', acknowledged: false,
  })), ['email', 'age', 'password', 'confirm', 'acknowledged'])
})
