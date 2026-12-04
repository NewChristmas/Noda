# Noda UI — роадмап компонентов в коде

Источник правды — файл Noda UI в Figma: около 150 компонентов в 12 группах. В коде сейчас 16 компонентов.
Порядок волн задан зависимостями: сначала то, на чём строятся следующие компоненты (Popover → Menu/Select, ListBox → Select/ComboBox, Calendar → DatePicker).

## Правила для каждого компонента (Definition of Done)

Компонент считается готовым, когда:

1. **Паритет с Figma.** Все свойства из таблицы Specs «Figma property → Code» есть в коде под тем же именем. Код может уметь больше, чем Figma, но не меньше (задержки тултипа, `autoGrow` и т. п. показываются в Controls).
2. **Токены.** Цвета, отступы, радиусы, типографика, тени и motion — только через токены. Радиусы компонента идут через shape-токены, а префикс компонента добавлен в `scripts/export-tokens.figma.js`.
3. **Состояния.** default, hover, pressed, focus-visible, disabled, invalid, pending — по Figma. Приоритет: disabled > invalid > focus > hover.
4. **Режимы.** Работает в светлой и тёмной теме и во всех shape-режимах (default, sharp, rounded, pill).
5. **Доступность.** Построен на React Aria; работа с клавиатуры, ARIA и контраст — по странице Accessibility в Figma; уважает reduced motion.
6. **Storybook.** Есть история Playground со всеми свойствами в Controls и по одной истории на ключевой сценарий.
7. **Документация.** Есть `.mdx`-страница по разделам Specs, Guidelines и Accessibility в Figma: когда использовать, варианты, размеры, Do/Don't, доступность, соответствие свойств.
8. **Тесты.** Unit-тест взаимодействия, автоматическая проверка доступности (axe), визуальный снимок.
9. **Экспорт.** Компонент экспортирован из `src/index.ts`, есть запись в changelog.

Системные правила (фаза 11), общие для всех компонентов:

10. **Ничего не уводит со страницы.** В историях и документации нет `href="#"`/`"/…"` и нативной отправки формы; ссылки в примерах с `preventDefault` или кнопки (глобальный guard в `.storybook/preview.tsx`).
11. **Вложенные скругления.** Радиус внутреннего элемента = радиус контейнера − отступ. Контейнер задаёт `--radius-outer` и `--pad`, дети используют утилиту `nested-radius` из `src/styles/index.css`.
12. **Ручки внутри шкалы.** Ход бегунка сдвинут на половину его размера, на 0% и 100% край ручки совпадает с краем шкалы.
13. **Ошибка заменяет описание.** Поле показывает либо описание, либо текст ошибки, в том числе внутри Form; фокус и invalid не бывают синим и красным одновременно (invalid сильнее).
14. **Фокус не дёргает.** Фокус, ховер и invalid не меняют ширину рамки, отступы, размер и форму: только ring/outline/box-shadow или рамка постоянной ширины.
15. **Отступ от краёв экрана.** Оверлеи не прижаты к краям viewport (минимум 8–16 px, с учётом safe-area).
16. **Истории не играют сами.** Play-тесты живут в отдельных историях с `tags: ['!dev', '!autodocs']`; у Playground и витрин нет `play`.
17. **Ховер не выходит за компонент** и отступает одинаково со всех сторон.
18. **Невозможные состояния убраны.** Состояния, которых не бывает или которых нет в Figma, удалены из историй и стилей (пропсы RAC остаются).

## Готово (волна 0)

| Группа | Компоненты |
|---|---|
| Foundations | Токены всех 7 коллекций (primitives, semantic Light/Dark, spacing, radius, typography, motion, shape), тени, минималистичный скроллбар |
| Buttons | Button, Icon Button, Close Button |
| Forms | Label, Helper Text, Input, Text Field, Text Area, Checkbox (+Group), Radio (+Group), Switch |
| Data Display | Badge, Accordion |
| Overlays | Tooltip |
| Feedback | Spinner (базовый, без своей страницы) |

## Фаза 1. Инфраструктура (до новых компонентов)

Без неё каждая следующая волна будет дороже.

**Статус: сделано**, кроме того, что упирается в тариф Figma.
- **Сделано:**
  - иконки (пакет `lucevias`);
  - сборка библиотеки (`dist/` с типами и `styles.css`);
  - тесты историй с axe (`npm test`);
  - визуальная регрессия (`npm run test:visual`, эталоны для macOS в репозитории, для Linux создаются в CI);
  - проверка токенов против Figma (`npm run tokens:check`, сейчас расхождений нет);
  - CI в GitHub Actions;
  - changesets;
  - запасной авторост Text Area для Firefox.
- **Заблокировано тарифом Figma Pro:**
  - Code Connect (нужен Organization или Enterprise);
  - проверка токенов в CI через Variables REST API (нужен Enterprise).
- **В самой Figma:** размер иконки CloseButton и цвет текста Badge warning.

Исходный план фазы:

- **Иконки.** Перенести набор LUCEVIAS Icons в пакет: SVG → React-компоненты с одинаковым API (`size`, наследование `currentColor`). Сейчас в историях временные встроенные SVG.
- **Сборка библиотеки.** Vite library mode с ESM и `.d.ts`; CSS с токенами — отдельным файлом. React и React Aria — в peerDependencies.
- **Тесты.** Vitest и Testing Library, axe для каждой истории через Storybook test-runner, визуальная регрессия (Chromatic или Playwright-снимки) в светлой и тёмной теме.
- **CI.** Typecheck, тесты, сборка Storybook и публикация превью на каждый PR.
- **Версии.** Changesets, semver, статусы компонентов как в Figma (Draft → Beta → Stable → Deprecated).
- **Связь с Figma.** Code Connect, чтобы в Dev Mode показывался реальный код компонента. Выгрузку токенов перевести из ручного запуска скрипта в команду или CI-проверку расхождений.
- **Долг из аудита.** Авторост Text Area в Firefox. Расхождения внутри Figma: размер иконки CloseButton, цвет текста Badge warning.

## Фаза 2. Базовые элементы и формы

**Статус: сделано.** 34 компонента, у каждого есть история, страница документации, тесты с axe и визуальные эталоны.

Простые компоненты без оверлеев. Они нужны почти везде.

| Группа | Компоненты |
|---|---|
| Buttons | Toggle Button, Button Group, Toolbar, Action Bar, FAB, Emoji Reaction Button, Pressable Feedback |
| Forms | Input Group, Number Field, Number Stepper, Search Field, Input OTP, Slider, Rating, Checkbox Button, Radio Button, Cell, Form |
| Data Display | Avatar, Chip, Tag Group, Kbd, Trend Chip, Number Value, Disclosure |
| Feedback | Progress, Meter, Skeleton, Spinner (полноценная страница), Alert, Empty State |
| Layout | Separator, Surface, Scroll Shadow |
| Navigation | Link |

## Фаза 3. Оверлеи

**Статус: сделано.** 15 компонентов. Снимки всех историй (85 в светлой теме) просмотрены вручную.

Здесь появляется общий фундамент для всплывающих окон: позиционирование, фокус-ловушка, анимации входа и выхода, scrim.

| Порядок | Компоненты |
|---|---|
| 1. Основа | Popover, Modal |
| 2. На основе Popover | Menu, Dropdown, Context Menu, Hover Card, Popconfirm |
| 3. На основе Modal | Alert Dialog, Drawer, Sheet, Command |
| 4. Уведомления | Toast, Notification |

## Фаза 4. Выбор

**Статус: сделано.** 10 компонентов в разделе Selection, как в Figma (вместе с Tag Group). Снимки всех историй просмотрены вручную.

Зависит от Popover (фаза 3).

| Порядок | Компоненты |
|---|---|
| 1. Основа | List Box |
| 2. На основе List Box | Select, Combo Box, Autocomplete, Inline Select, Native Select |
| 3. Сложные | Cascader, Transfer, Emoji Picker |

## Фаза 5. Навигация

**Статус: сделано.** 8 компонентов. Снимки всех историй просмотрены вручную.

Tabs, Segmented Control, Breadcrumbs, Pagination, Stepper, Navbar, Sidebar, Floating TOC.

## Фаза 6. Дата, время и цвет

**Статус: сделано.** 13 компонентов (Date Picker — одиночная дата и период, на мобильных открывается в Sheet). Снимки всех историй просмотрены вручную. Agenda: удаление, перенос и изменение длительности событий с клавиатуры, многодневные события, время по локали.

| Порядок | Компоненты |
|---|---|
| 1. Основа | Calendar, Date Field, Time Field |
| 2. На основе основы | Date Range Field, Date Picker, Time Picker, Agenda |
| 3. Цвет | Color Swatch, Color Slider, Color Area, Color Field, Color Swatch Picker, Color Picker |

## Фаза 7. Отображение данных и раскладка

**Статус: сделано.** 20 компонентов. Снимки всех историй просмотрены вручную; у Map визуальных снимков нет (тайлы грузятся из сети, истории помечены `skip-visual`), тесты с axe есть. Rich Text Editor на Tiptap, Map на MapLibre GL: приложение само подключает CSS MapLibre и задаёт `setWorkerUrl` (см. страницу Map). Закрыты пробелы: каскадный выбор в Tree, `autoSaveId` у Resizable, слои Map (Route, Zone, Heatmap, Arc). Спиннер в Picture Card в Figma скрыт, поэтому не выводится.

| Группа | Компоненты |
|---|---|
| Карточки и списки | Card, Item Card, List Item, List View, Image, Carousel, Holo Card, Widget, KPI |
| Таблицы и деревья | Table, Data Grid, Tree, Timeline, Kanban |
| Раскладка | App Layout, Resizable, Scroll |
| Тяжёлые | Map, Upload, Rich Text Editor (библиотеки выбираются отдельно) |

## Фаза 8. Графики

**Статус: сделано.** Recharts. Общая основа (цвета серий из токенов, оси, сетка, легенда, скрытая таблица данных), Chart Tooltip, Line (+ Sparkline), Area, Bar, Composed, Pie, Radar, Radial. Навигация стрелками между точками (у Radial её нет, Recharts не даёт). Визуальные эталоны графиков создадутся при следующем прогоне `npm run test:visual`; ручной просмотр снимков пропущен.

Chart Tooltip, Line, Area, Bar, Composed, Pie, Radar, Radial. Сначала выбрать библиотеку (например, Recharts) и сделать общую тему по токенам (`chart/series-1…6`, оси, сетка, тултип). Затем каждый график — тонкая обёртка над ней.

## Фаза 9. AI

**Статус: сделано.** 14 компонентов (+ StreamMarkdown, Chat Tool Group). Markdown на react-markdown + remark-gfm с починкой незаконченного Markdown при стриме, Code Block на Shiki (тема на CSS-переменных из токенов accent/700, языки грузятся по требованию). Визуальные эталоны и ручной просмотр снимков пропущены по решению пользователя. Не сделано по Figma: перетаскивание мышью в очереди Prompt Input (только клавиатура); иконок thumbs-up/down и робота нет в lucevias, стоят замены.

Chat Message, Chat Message Actions, Chat Conversation, Chat List View, Chat Loader, Chat Attachment, Chat Source, Chat Tool, Chain of Thought, Prompt Input, Prompt Suggestion, Markdown, Code Block, Text Shimmer. Зависят от Avatar, Card, Popover и Scroll.

## Фаза 10. Шаблоны документации

**Статус: сделано.** В Figma раздел Templates — шаблон документации компонента (Documentation kit, Specs, Guidelines, Accessibility), а не экраны продукта. По нему сделаны блоки Storybook в `.storybook/blocks.tsx` (Hero, DocTabs, Section, TokenTable, MeasureTable, KeyTable, Callout, Frame, DoDont, ContrastPairs с живым расчётом контраста), и все 131 страница документации переведены на шапку и вкладки Specs / Guidelines / Accessibility. Значения токенов взяты из кода компонентов. Нет из Figma: иллюстрации анатомии с выносками и размерами, оверлей зон касания, APCA. Экраны продукта (дашборд, чат, настройки) из готовых компонентов можно собрать отдельно.

## Фаза 11. Исправления после ревью

**Статус: сделано** (кроме решений ниже). Девять системных правил реализованы в общих атомах (поле и HelperText, утилита `nested-radius`, общий трек ручек, перехват кликов в Storybook, скрытые тестовые истории) и внесены в Definition of Done. Правки компонентов по таблице 11.3 и превью всех страниц документации сделаны; немодальный поповер Date Picker прошёл ревью архитектора (исправлено 9 ошибок фокуса и доступности). Визуальная проверка — за пользователем.

**Ждут решения:**
- Switch: контраст выключенной дорожки ниже 3:1.
- Slider: круглые ручки уменьшены до высоты трека (20 px вместо 24 px в Figma), чтобы не выходить за пределы.
- Notification: сейчас это значок в углу элемента; если нужна стопка уведомлений в углу экрана — её роль сейчас играет Toast.
- lucevias: иконки `ArrowRight` и `ArrowLeft` перепутаны в самом пакете (в Transfer стоит обход с комментарием).
- Жёлтые Badge и Notification: фон `noda/yellow/500` напрямую — нет семантического токена «warning strong»; стоит добавить в Figma.
- Firefox: в Data Grid со sticky header вертикальный скроллбар идёт вдоль заголовка (в Chromium — под ним).

Источник — ревью пользователя (`~/Desktop/Noda UI — исправления.md`). Сначала системные правила: они закрывают сразу много пунктов, и их легко сломать снова, поэтому каждое становится частью Definition of Done.

### 11.1. Системные правила (применить везде, затем добавить в Definition of Done)

1. **Ничего не уводит со страницы.** Ни один компонент в историях и документации не перезагружает страницу и не переходит по ссылке при клике (`href="#"`, `href="/…"`, отправка формы). Ссылки в примерах — с `preventDefault` или кнопки.
2. **Вложенные скругления.** Радиус внутреннего элемента = радиус контейнера − отступ. Касается ховеров и кнопок внутри панелей: Toolbar, меню Rich Text Editor, Inline Select, кнопки в Tooltip, ховер Item Card, кнопки Map, Accordion.
3. **Ручки не выходят за трек.** Бегунок остаётся внутри шкалы: Slider (в том числе круги в Formatted), Color Slider, Color Area.
4. **Ошибка заменяет описание.** У поля одновременно показывается либо описание, либо текст ошибки; ошибка видна и внутри Form. Синий фокус и красная ошибка не показываются вместе (Checkbox Button invalid). Применить ко всем полям.
5. **Поля не дёргаются при фокусе.** Фокус не меняет размер, форму и положение поля (Date Picker и все формы).
6. **Отступ от краёв экрана.** Оверлеи не прижаты к краям viewport (мобильный Sheet у Date Picker, Drawer).
7. **Истории не играют сами.** При открытии истории ничего не воспроизводится и не пропадает: play-тесты уходят в отдельные тестовые истории, которых нет в документации (Segmented Control Playground, Date Picker RangeApplyAndCancel, Agenda KeyboardEditing и Interactive).
8. **Ховер не выходит за компонент** и одинаково отступает со всех сторон (Chat Tool, Accordion).
9. **Невозможные состояния убрать.** Disabled у Color Area и Color Slider выглядит невозможно: либо убрать состояние, либо перерисовать (уточнить в Figma).

### 11.2. Превью в документации

Обложка (Hero) каждой страницы показывает компонент целиком, без скролла и обрезки; компонент адаптируется под превью (меньше данных, компактный размер). Проверить все страницы. Уже найдены: Chat Tool, Color Picker, Stepper, Sidebar, Segmented Control (Disabled), Floating TOC, Transfer, Select, Inline Select, Emoji Picker (двойной скролл в Sizes), Combo Box, Cascader, Autocomplete, Sheet, Popconfirm, Hover Card, Context Menu, Command, Date Picker, Agenda (слишком большое), Calendar (не поместилось), App Layout, Resizable, Upload.

### 11.3. Компоненты

| Группа | Что исправить |
|---|---|
| Кнопки | Toolbar: внутренние скругления (правило 2). Pressable Feedback: анимацию Progress sweep заменить на «Hold to publish» по образцу designbookmark.com (те же пружины stiffness/damping, наши токены и тексты). |
| Формы | Number Field: без разделителя между кнопками и текстом, кнопки залитые с отступами (как Number Stepper With label); если кнопки справа — разделитель есть, но без обрезки и с ровным выравниванием. Number Stepper: ввод до 100, после 99 — «99+». Rating: сердца красные с чёрной обводкой. Rich Text Editor: у верхнего меню ровная граница без тени. Upload: кнопка закрытия Picture Card по дизайну, без белой зоны внутри прогресса. |
| Выбор | Transfer: стрелки перепутаны (вправо — в правый список), состояния консистентные, меньше скруглений и отступов. Tag Group (Removable): отступ над кнопкой удаления равен отступу справа. Select Multiple: выпадающий список и состояния. List Box Small: отступ между пунктами. Combo Box: кнопка очистки соразмерна шеврону. Cascader: наведение на последний уровень не выбирает пункт. |
| Дата и время | Date Picker: фокус остаётся в поле после открытия календаря. Calendar: недоступные даты просто disabled, без зачёркивания. Time Picker (Quarter hours): выпадашка по содержимому, без пустоты. Agenda: перетаскивание событий мышью с превью места вставки. |
| Цвет | Color Swatch Picker: без обводки у самих цветов. Color Field: правило 4. Color Area и Color Slider: правила 3 и 9. |
| Навигация | Tabs (With icons): плавная анимация индикатора без рывков. Stepper: разделительная линия выровнена одинаково во всех вариантах. Segmented Control: убрать разделители в With icons and separators, анимация не играет сама, текст активного сегмента в disabled тоже приглушён. |
| Оверлеи | Popover, Popconfirm, Hover Card: стрелка сломана при размещении слева и справа. Sheet: новая аккуратная кнопка закрытия, у ручки нет синей рамки. Иконка закрытия: заменить на более аккуратную во всей системе (только её). Drawer: только слева и справа, со скруглениями и отступом от краёв экрана (как Drawer в shadcn). Notification: проработать место появления; жёлтый залитый — с белой цифрой. Toast: стопка, чтобы показывать больше трёх. |
| Отображение данных | Accordion (Bordered): без разделителя после последнего пункта. Badge: жёлтый залитый с белым текстом и иконкой. Kbd: без тени, с обводкой (стиль shadcn Kbd). Data Grid: в Sticky header скролл не заходит под заголовок; в Pinned починить обрезку и разделители. KPI Group: график не вылезает. Item Card (Group variants): ховер. Map: ховер кнопок. Kanban: без ручки перетаскивания, перетаскивание остаётся. List View: у выделенного пункта нет разделителей. |
| Раскладка | Resizable: иконка в ручке строго по центру. Scroll: полоса не наезжает на контент. Surface: текст в примерах по центру. |
| AI | Chat Conversation: пересобрать страницу, разные аватары в примере. Chat Message (Streaming, Loading): строка выровнена по аватару. Chain of Thought: обрезка контента и выравнивание. Chat Tool: правила 8 и превью. Prompt Input: фокус меньше; кнопка отправки синяя, как в Figma; перетаскивание мышью в очереди. Chat Message Actions: повторяющиеся истории. Text Shimmer: перенести в раздел «Анимация». |

### 11.4. Решения и проверки

- **Switch:** контраст выключенной дорожки ниже 3:1 после удаления обводки. Решить: вернуть обводку, сделать дорожку темнее или оставить.
- **Иконки:** в lucevias нет thumbs up/down, робота, Wrench, Sparkle, Translate, Quote; сейчас стоят замены.
- **Документация:** сверить с Figma строки токенов, выведенные из классов (Navbar, Sidebar, Stepper, Tabs, Floating TOC, Avatar) и значения без токена в Figma (серии графиков, `noda/neutral/*`). Иллюстрации анатомии, оверлей зон касания и APCA — передано в чат Figma.
- **Визуальные эталоны:** после исправлений прогнать `npm run test:visual` (для фаз 8–10 эталонов нет).

## Фаза 12. Новые компоненты

**Статус: начата.** Сделаны один в один с shadcn (Figma → код → документация): Bubble (+ Bubble Group), Marker, Checkpoint, Confirmation, Trace, Context. Решения пользователя: кнопки Noda sm 32 px, текст P2 14/20, цвета из токенов Noda.

Сравнение с [shadcn/ui](https://ui.shadcn.com/docs/components) и [AI Elements](https://ui.shadcn.com/docs/ai-elements). Уже закрыто нашими компонентами: Collapsible (Disclosure), Data Table (Data Grid), Dialog (Modal), Empty (Empty State), Item (Item Card, List Item), Scroll Area (Scroll), Toggle Group (Toggle Button), Aspect Ratio (Image), Message Scroller (Chat Conversation), Attachment (Chat Attachment), Sources (Chat Source), Suggestion (Prompt Suggestion), Tool (Chat Tool), Reasoning (Chain of Thought).

| Порядок | Компоненты |
|---|---|
| 1. Из ревью | Bubble (пузырь сообщения с реакциями и группой), Trace (список шагов со статусами, сворачиваемые детали), Checkpoint (точка возврата в диалоге), Confirmation (подтверждение перед запуском инструмента), Context (заполненность контекстного окна: Hover Card + Progress), стопка Toast |
| 2. Базовые из shadcn | Menubar, Navigation Menu, Marker (разделитель-метка в ленте), Typography (заголовки, абзацы, списки, цитаты по токенам), Field (общая обёртка поля: подпись, описание, ошибка — для правила 4), Questionnaire, Direction (поддержка RTL) |
| 3. AI Elements | Inline Citation, Model Selector, Plan, Task, Queue (отдельно от Prompt Input), Subagent, File Tree (вариант Tree), Terminal, Stack Trace, Test Results |

Каждый компонент сначала появляется в Figma (страница со Specs, Guidelines, Accessibility), потом в коде по Definition of Done.

## Фаза 13. Анимация

Отдельный раздел «Анимация» в Storybook: Text Shimmer (перенос из AI), Pressable Feedback, Hold to publish. Референсы для разбора и переноса: [skiper103](https://skiper-ui.com/v1/skiper103), [skiper1](https://skiper-ui.com/v1/skiper1). Каждая анимация сначала делается в Figma, в инструменте анимации (timeline) файла Noda UI, а код повторяет её тайминг и easing; внешние образцы (designbookmark.com: Hold to publish, Goo thinking, Word roll, Pull to refresh, File drop) — исходные данные для анимации в Figma. Общие пружины и длительности — из токенов motion; всё уважает reduced motion.

## Развитие после выпуска

- **Синхронизация с Figma.** Любое изменение в Figma проходит одинаково: выгрузить токены, сравнить таблицы свойств, обновить компонент и документацию, сделать changeset. Расхождения внутри самой Figma фиксируются в Figma, а не обходятся в коде.
- **Версии и устаревание.** Ломающие изменения API — только в мажорной версии. Перед удалением компонент получает статус Deprecated и описание миграции.
- **Качество.** Визуальные снимки и axe блокируют PR. Раз в квартал — аудит доступности и производительности (размер бандла, лишние ререндеры).
- **Вклад.** Новый компонент или вариант проходит те же шаги, что в Figma (Contribute): проверить, что существующий компонент не решает задачу; собрать на токенах; пройти Definition of Done; статус Beta → ревью → Stable.
