import { readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDirectory = dirname(fileURLToPath(import.meta.url))
const localesDirectory = join(scriptDirectory, '..', 'src', 'i18n', 'locales')
const referenceLocale = 'en'
const expectedLocales = ['en', 'es', 'pt-BR', 'it', 'de']

const listJsonFiles = (directory) =>
  readdirSync(directory)
    .filter((entry) => {
      const entryPath = join(directory, entry)

      return statSync(entryPath).isFile() && entry.endsWith('.json')
    })
    .sort()

const readJson = (filePath) => {
  try {
    return JSON.parse(readFileSync(filePath, 'utf8'))
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)

    throw new Error(`${relative(localesDirectory, filePath)}: ${message}`)
  }
}

const flatten = (value, currentPath = '', entries = new Map()) => {
  const type = Array.isArray(value) ? 'array' : typeof value

  if (value === null || type !== 'object') {
    entries.set(currentPath, { type: value === null ? 'null' : type, value })
    return entries
  }

  if (Array.isArray(value)) {
    entries.set(currentPath, { type, value })
    return entries
  }

  const keys = Object.keys(value).sort()

  if (keys.length === 0) {
    entries.set(currentPath, { type: 'object', value })
    return entries
  }

  for (const key of keys) {
    const nextPath = currentPath ? `${currentPath}.${key}` : key
    flatten(value[key], nextPath, entries)
  }

  return entries
}

const interpolationVariables = (value) => {
  if (typeof value !== 'string') {
    return []
  }

  const variables = new Set()
  const interpolationPattern = /{{-?\s*([\w.]+)(?:\s*,[^}]*)?\s*}}/g

  for (const match of value.matchAll(interpolationPattern)) {
    variables.add(match[1])
  }

  return [...variables].sort()
}

const sameValues = (left, right) =>
  left.length === right.length &&
  left.every((value, index) => value === right[index])

const errors = []

const availableLocales = readdirSync(localesDirectory)
  .filter((entry) => statSync(join(localesDirectory, entry)).isDirectory())
  .sort()

for (const locale of expectedLocales) {
  if (!availableLocales.includes(locale)) {
    errors.push(`Missing locale directory: ${locale}`)
  }
}

for (const locale of availableLocales) {
  if (!expectedLocales.includes(locale)) {
    errors.push(`Unexpected locale directory: ${locale}`)
  }
}

const referenceDirectory = join(localesDirectory, referenceLocale)
const referenceFiles = listJsonFiles(referenceDirectory)

for (const locale of expectedLocales.filter(
  (item) => item !== referenceLocale,
)) {
  const localeDirectory = join(localesDirectory, locale)
  let localeFiles = []

  try {
    localeFiles = listJsonFiles(localeDirectory)
  } catch {
    continue
  }

  for (const fileName of referenceFiles) {
    if (!localeFiles.includes(fileName)) {
      errors.push(`${locale}: missing namespace file ${fileName}`)
    }
  }

  for (const fileName of localeFiles) {
    if (!referenceFiles.includes(fileName)) {
      errors.push(`${locale}: unexpected namespace file ${fileName}`)
    }
  }

  for (const fileName of referenceFiles.filter((file) =>
    localeFiles.includes(file),
  )) {
    let referenceEntries
    let localeEntries

    try {
      referenceEntries = flatten(readJson(join(referenceDirectory, fileName)))
      localeEntries = flatten(readJson(join(localeDirectory, fileName)))
    } catch (error) {
      errors.push(error instanceof Error ? error.message : String(error))
      continue
    }

    for (const [key, referenceEntry] of referenceEntries) {
      const label = `${locale}/${fileName}:${key}`
      const localeEntry = localeEntries.get(key)

      if (!localeEntry) {
        errors.push(`${label}: missing key`)
        continue
      }

      if (localeEntry.type !== referenceEntry.type) {
        errors.push(
          `${label}: expected ${referenceEntry.type}, received ${localeEntry.type}`,
        )
        continue
      }

      const expectedVariables = interpolationVariables(referenceEntry.value)
      const receivedVariables = interpolationVariables(localeEntry.value)

      if (!sameValues(expectedVariables, receivedVariables)) {
        errors.push(
          `${label}: interpolation variables differ ` +
            `(expected [${expectedVariables.join(', ')}], ` +
            `received [${receivedVariables.join(', ')}])`,
        )
      }
    }

    for (const key of localeEntries.keys()) {
      if (!referenceEntries.has(key)) {
        errors.push(`${locale}/${fileName}:${key}: unexpected key`)
      }
    }
  }
}

if (errors.length > 0) {
  console.error(`i18n validation failed with ${errors.length} error(s):`)
  for (const error of errors.sort()) {
    console.error(`- ${error}`)
  }
  process.exitCode = 1
} else {
  process.stdout.write(
    `i18n validation passed: ${expectedLocales.length} locales, ` +
      `${referenceFiles.length} namespaces.\n`,
  )
}
