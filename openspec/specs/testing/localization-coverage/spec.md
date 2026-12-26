# testing/localization-coverage Specification

> **Покрытие переводов** · [Руководство](../../../../docs/LOCALIZATION.md) · [Материал для сверки](../../../../frontend/tests/catalog-translations.test.mjs)
>
> Пример проверки. Сравните названия и значения вариантов одной модели на SR и EN. С отсутствующим переводом проверьте предусмотренный резервный текст.
>
> Требований в документе — 3. [Localization checks rely on real en and sr strings](#requirement-localization-checks-rely-on-real-en-and-sr-strings) · [Parity of Serbian and English routes is checked in CI](#requirement-parity-of-serbian-and-english-routes-is-checked-in-ci) · [Locale switching and persistence has a check](#requirement-locale-switching-and-persistence-has-a-check)

## Purpose
Фиксирует локализационные проверки: опору на реальные строки словарей en и sr, проверку парности сербских и английских маршрутов в CI и проверку переключения и сохранения локали.

## Requirements

### Requirement: Localization checks rely on real en and sr strings

Тесты локализации SHALL утверждать наличие реальных англоязычных и
сербскоязычных строк витрины из файлов `frontend/src/messages/`, а не абстрактных
заглушек. Русские переводы витринного текста в тестах и фикстурах SHALL не
использоваться.

#### Scenario: Assertion on an English string
- **WHEN** тестируется компонент или маршрут витрины в локали `en`
- **THEN** утверждение проверяет конкретную английскую строку из сообщений
  приложения

#### Scenario: Assertion on a Serbian string
- **WHEN** тестируется тот же сценарий в локали `sr`
- **THEN** утверждение проверяет конкретную сербскую строку (латиница или кириллица
  — так, как она записана в сообщениях приложения), а не её перевод на русский

### Requirement: Parity of Serbian and English routes is checked in CI

Скрипт `frontend/test-support/verify-localized-routes.mjs` SHALL продолжать
исполняться в workflow `Verify storefront and backend`, и новые языковые маршруты
SHALL покрываться его проверкой парности `/rs` и `/en`.

#### Scenario: Asymmetric route breaks CI
- **WHEN** добавлен маршрут, существующий только в одной локали
- **THEN** шаг проверки локализованных маршрутов завершается ошибкой

### Requirement: Locale switching and persistence has a check

Поведение выбора локали (URL-префикс, cookie, редирект корня) SHALL иметь
тестовое подтверждение в существующих тестах (`browser-locale.test.mjs`,
`english-routing.test.mjs`, `localized-cart.test.mjs`) и не регрессировать.

#### Scenario: Root follows the browser language
- **WHEN** запрос корня приходит с заголовком `Accept-Language` для `en`
- **THEN** существующий тест подтверждения редиректа/выбора локали проходит,
  и новый код не ломает это поведение
