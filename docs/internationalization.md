# Internationalization

## Supported locales

Fookus currently ships complete Phase 1 resources for:

- English (`en`), the fallback language
- Spanish (`es`)
- Brazilian Portuguese (`pt-BR`)
- Italian (`it`)
- German (`de`)

The language preference is either one of these locale identifiers or `system`.

Device locale mapping is intentionally broad:

- English variants map to `en`.
- Spanish variants map to `es`.
- Portuguese variants map to `pt-BR`.
- Italian variants map to `it`.
- German variants map to `de`.
- Unsupported or missing locales fall back to `en`.

`expo-localization` supplies the device locale. i18next and react-i18next apply changes without restarting the application.

## Namespaces

Locale JSON files live under `src/i18n/locales/<locale>/`. Every locale currently contains:

- `common.json`
- `navigation.json`
- `focus.json`
- `statistics.json`
- `history.json`
- `profile.json`
- `settings.json`
- `notifications.json`
- `errors.json`

English is the structural reference. `src/i18n/resources.ts` imports every locale explicitly so Metro bundles the resources deterministically.

## Type safety

`src/i18n/i18next.d.ts` augments i18next using the English resource shape. Components should select a namespace and use typed keys:

```tsx
const { t } = useTranslation('focus')

return <Text>{t('actions.start')}</Text>
```

Do not bypass type checking with arbitrary strings or assertions. Translation keys belong in resource files, including:

- buttons and navigation labels
- accessibility labels and hints
- placeholders and validation messages
- alerts, confirmations, errors, and empty states
- notification titles and bodies
- subscription and advertisement consent copy

Do not concatenate translated fragments into sentences. Use interpolation and plural forms so translators can control word order.

## Preference and initialization

The preference store persists `languagePreference` in `expo-sqlite/kv-store`. `system` remains a real preference rather than being replaced with the current device language.

At startup:

1. wait for preferences to hydrate;
2. resolve `system` against `getLocales()`;
3. call `initializeI18n` before presenting translated screens;
4. call `changeLanguagePreference` immediately after a user selection.

When the preference is `system`, application lifecycle integration should re-evaluate the device locale after returning to the foreground so an operating-system language change can be reflected without resetting the saved preference.

## Regional formatting

Use helpers from `src/i18n/format.ts` for dates, times, numbers, percentages, and calendar-day labels. They map supported application languages to concrete Intl locales.

Store timestamps in UTC, but format them in the user's current locale and time zone. Never store a formatted date as domain data.

RevenueCat-provided price strings are already localized by the store and must be displayed as received. Never construct a price from a hardcoded currency symbol or the commercial target prices in planning documents.

## Validation

Run:

```sh
npm run i18n:check
```

`scripts/check-i18n.mjs` verifies:

- the exact expected locale directories;
- the same namespace files as English;
- missing and additional nested keys;
- value-type consistency;
- matching interpolation variables.

The checker does not evaluate translation quality, truncation, cultural appropriateness, or visual layout. Review those manually on representative devices, especially German strings and large font settings.

## Adding or changing copy

1. Choose the narrowest existing namespace, or add the namespace to all locales.
2. Add the English key first with the complete sentence and interpolation variables.
3. Add natural Spanish, Brazilian Portuguese, Italian, and German translations.
4. Update `src/i18n/resources.ts` when a namespace file is added.
5. Use the key in the component or service.
6. Run `npm run i18n:check`, `npm run typecheck`, and the relevant UI tests.
7. Inspect wrapping, accessibility labels, and dialogs on a small screen and with large text.

## Future RTL support

No RTL locale is enabled in Phase 1. Layout code should still prefer logical alignment, flexible widths, and direction-aware icons. Adding the first RTL locale will require dedicated navigation, animation, icon-direction, and device testing before it can be declared supported.
