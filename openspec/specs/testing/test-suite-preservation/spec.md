# testing/test-suite-preservation Specification

> **Сохранение покрытия** · [Руководство](../../../../docs/TESTING-RULES.md) · [Материал для сверки](../../../../docs/02_EXISTING_TESTS_AUDIT.md)
>
> Пример проверки. Сопоставьте старое утверждение с проверкой после рефакторинга. Сохраните отрицательный случай. Равное число тестов не гарантирует тот же набор проверок.
>
> Требований в документе — 3. [Mass deletion of mock tests is forbidden](#requirement-mass-deletion-of-mock-tests-is-forbidden) · [Chain: source test - gap - added test - result](#requirement-chain-source-test---gap---added-test---result) · [Number of checks does not decrease](#requirement-number-of-checks-does-not-decrease)

## Purpose
Фиксирует сохранность существующего тестового набора: запрет массового удаления мок-тестов, обязательную цепочку «исходный тест — пробел — добавленный тест — результат» и контроль, чтобы количество проверок не уменьшалось.

## Requirements

### Requirement: Mass deletion of mock tests is forbidden

Существующие полезные unit-, component-, db-integration- и мок-тесты SHALL быть
сохранены. Массовое удаление или переписывание «с нуля» SHALL считаться дефектом.
Сначала отображается назначение теста и его покрытие, затем добавляются или
улучшаются проверки.

#### Scenario: Strengthening instead of deletion
- **WHEN** требуется повысить достоверность покрытия критичной границы
- **THEN** существующий мок-тест сохранён, а рядом добавлен отдельный тест
  более высокого уровня (реальный HTTP/БД/SMTP-контур)

#### Scenario: Current suites are preserved
- **WHEN** изменения `modernize-existing-tests` применены
- **THEN** все ранее исполнявшиеся тесты каталогов `frontend/tests/` и
  `backend/tests/` продолжают существовать и исполняться; точное число файлов
  не является контрактом и меняется вместе с набором

### Requirement: Chain: source test - gap - added test - result

Для каждого изменения тестового набора SHALL отображаться цепочка: исходный тест →
отсутствующая гарантия → добавленный тест более высокого слоя → наблюдаемый результат.

#### Scenario: Chain in the change description
- **WHEN** pull request изменяет тестовые файлы
- **THEN** в описании приведена цепочка для каждого добавленного или изменённого
  набора проверок

### Requirement: Number of checks does not decrease

Суммарное число исполняемых проверок (сценариев/утверждений) SHALL не уменьшаться.
Каждый отказ от конкретной проверки SHALL быть задокументирован с обоснованием.

#### Scenario: Giving up a check is accounted for
- **WHEN** в ходе модернизации от какой-либо проверки решено отказаться
- **THEN** отказ задокументирован с обоснованием, а суммарное число остальных
  проверок не стало меньше, чем до изменений
