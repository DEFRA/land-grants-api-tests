import { getExpectedActionVersion } from './actionVersions.js'

export function validateExpectedSupplements(supplements, testCase) {
  const expectedCodes = new Set()
  const expectations = []

  for (let index = 1; index <= 4; index++) {
    const suffix = index === 1 ? '' : String(index)
    const fields = [
      `expectedSupplementCode${suffix}`,
      `expectedAvailabilityUnit${suffix}`,
      `expectedAvailabilityValue${suffix}`,
      `expectedIsAvailable${suffix}`
    ]
    const values = fields.map((field) => (testCase[field] ?? '').trim())

    if (values.every((value) => value === '')) continue

    if (values.some((value) => value === '')) {
      throw new Error(
        `Supplement ${index}: all expectation fields are required (${fields.join(', ')})`
      )
    }

    const [code, unit, value, available] = values
    const numericValue = Number(value)
    if (!Number.isFinite(numericValue) || numericValue < 0) {
      throw new Error(
        `Supplement ${index}: invalid availability value "${value}"`
      )
    }
    if (!['true', 'false'].includes(available.toLowerCase())) {
      throw new Error(`Supplement ${index}: invalid isAvailable "${available}"`)
    }
    if (expectedCodes.has(code)) {
      throw new Error(`Duplicate expected supplement code: ${code}`)
    }

    expectedCodes.add(code)
    expectations.push({
      code,
      unit,
      value: numericValue,
      isAvailable: available.toLowerCase() === 'true'
    })
  }

  if (expectations.length === 0) return
  if (!Array.isArray(supplements)) {
    throw new Error('Response supplements must be an array')
  }

  for (const expected of expectations) {
    const actual = supplements.find(
      (supplement) => supplement.code === expected.code
    )
    if (!actual) {
      throw new Error(`Expected supplement ${expected.code} was not returned`)
    }
    if (
      actual.version !== undefined &&
      actual.version !== getExpectedActionVersion(expected.code, testCase)
    ) {
      throw new Error(
        `Supplement ${expected.code}: expected version ${getExpectedActionVersion(expected.code, testCase)} but got ${actual.version}`
      )
    }
    if (
      actual.availability?.unit !== expected.unit ||
      actual.availability?.value !== expected.value ||
      actual.isAvailable !== expected.isAvailable
    ) {
      throw new Error(
        `Supplement ${expected.code}: expected ${JSON.stringify({
          availability: { unit: expected.unit, value: expected.value },
          isAvailable: expected.isAvailable
        })} but got ${JSON.stringify({
          availability: actual.availability,
          isAvailable: actual.isAvailable
        })}`
      )
    }
  }
}
