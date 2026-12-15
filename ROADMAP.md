# Noda UI — роадмап компонентов в коде

Источник правды — файл Noda UI в Figma: около 150 компонентов в 12 группах. В коде сейчас 16 компонентов.
Порядок волн задан зависимостями: сначала то, на чём строятся следующие компоненты (Popover → Menu/Select, ListBox → Select/ComboBox, Calendar → DatePicker).

## Правила для каждого компонента (Definition of Done)

Компонент считается готовым, когда:

1. **Паритет с Figma.** Все свойства из таблицы Specs «Figma property → Code» есть в коде под тем же именем. Код может уметь больше, чем Figma, но не меньше (задержки тултипа, `autoGrow` и т. п. показываются в Controls).
2. **Токены.** Цвета, отступы, радиусы, типографика, тени и motion — только через токены. Радиусы компонента идут через shape-токены, а префикс компонента добавлен в `scripts/export-tokens.figma.js`.
3. **Состояния.** default, hover, pressed, focus-visible, disabled, invalid, pending — по Figma. Приоритет: disabled > invalid > focus > hover.
4. **Режимы.** Работает в светлой и тёмной теме и во всех shape-режимах (default, sharp, rounded, pill).
5. **Доступность.** Работа с клавиатуры, ARIA и контраст — по странице Accessibility в Figma; уважает reduced motion.
6. **Документация.** Есть история Playground со всеми свойствами в Controls и по одной истории на ключевой сценарий.
7. **Документация.** Есть `.mdx`-страница по разделам Specs, Guidelines и Accessibility в Figma: когда использовать, варианты, размеры, Do/Don't, доступность, соответствие свойств.
8. **Тесты.** Unit-тест взаимодействия, автоматическая проверка доступности, визуальный снимок.
9. **Экспорт.** Компонент экспортирован из `src/index.ts`, есть запись в changelog. Если изменение заметно в проектах (новое умолчание, переименование, ломающее API), в записи есть блок «What to do in your projects» с шагами миграции (шаблон в `.changeset/README.md`).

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
19. **Каждый исправленный баг — тест-сторож.** Исправление приходит с историей-тестом (play или unit), который падает без исправления; в имени — номер задачи или короткое описание бага.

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
  - тесты историй с автоматической проверкой доступности (`npm test`);
  - визуальная регрессия (`npm run test:visual`, эталоны для macOS в репозитории, для Linux создаются в CI);
  - проверка токенов против Figma (`npm run tokens:check`, сейчас расхождений нет);
  - CI в GitHub Actions;
  - заметки о релизах;
  - запасной авторост Text Area для Firefox.
- **Заблокировано тарифом Figma Pro:**
  - Code Connect (нужен Organization или Enterprise);
  - проверка токенов в CI через Variables REST API (нужен Enterprise).
- **В самой Figma:** размер иконки CloseButton и цвет текста Badge warning.

Исходный план фазы:

- **Иконки.** Перенести набор LUCEVIAS Icons в пакет: SVG → React-компоненты с одинаковым API (`size`, наследование `currentColor`). Сейчас в историях временные встроенные SVG.
- **Сборка библиотеки.** Vite library mode с ESM и `.d.ts`; CSS с токенами — отдельным файлом. React — в peerDependencies.
- **Тесты.** Unit-тесты, автоматическая проверка доступности для каждой истории, визуальная регрессия (снимки) в светлой и тёмной теме.
- **CI.** Typecheck, тесты, сборка документации и публикация превью на каждый PR.
- **Версии.** Заметки о релизах, semver, статусы компонентов как в Figma (Draft → Beta → Stable → Deprecated).
- **Связь с Figma.** Code Connect, чтобы в Dev Mode показывался реальный код компонента. Выгрузку токенов перевести из ручного запуска скрипта в команду или CI-проверку расхождений.
- **Долг из аудита.** Авторост Text Area в Firefox. Расхождения внутри Figma: размер иконки CloseButton, цвет текста Badge warning.

## Фаза 2. Базовые элементы и формы

**Статус: сделано.** 34 компонента, у каждого есть история, страница документации, тесты с автоматической проверкой доступности и визуальные эталоны.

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

**Статус: сделано.** 20 компонентов. Снимки всех историй просмотрены вручную; у Map визуальных снимков нет (тайлы грузятся из сети, истории помечены `skip-visual`), тесты с автоматической проверкой доступности есть. Приложение само подключает CSS и воркер карты через `setWorkerUrl` (см. страницу Map). Закрыты пробелы: каскадный выбор в Tree, `autoSaveId` у Resizable, слои Map (Route, Zone, Heatmap, Arc). Спиннер в Picture Card в Figma скрыт, поэтому не выводится.

| Группа | Компоненты |
|---|---|
| Карточки и списки | Card, Item Card, List Item, List View, Image, Carousel, Holo Card, Widget, KPI |
| Таблицы и деревья | Table, Data Grid, Tree, Timeline, Kanban |
| Раскладка | App Layout, Resizable, Scroll |
| Тяжёлые | Map, Upload, Rich Text Editor (библиотеки выбираются отдельно) |

## Фаза 8. Графики

**Статус: сделано.** Общая основа (цвета серий из токенов, оси, сетка, легенда, скрытая таблица данных), Chart Tooltip, Line (+ Sparkline), Area, Bar, Composed, Pie, Radar, Radial. Навигация стрелками между точками (у Radial её нет, библиотека графиков не даёт). Визуальные эталоны графиков создадутся при следующем прогоне `npm run test:visual`; ручной просмотр снимков пропущен.

Chart Tooltip, Line, Area, Bar, Composed, Pie, Radar, Radial. Сначала выбрать библиотеку графиков и сделать общую тему по токенам (`chart/series-1…6`, оси, сетка, тултип). Затем каждый график — тонкая обёртка над ней.

## Фаза 9. AI

**Статус: сделано.** 14 компонентов (+ StreamMarkdown, Chat Tool Group). Markdown с починкой незаконченного Markdown при стриме, Code Block (тема на CSS-переменных из токенов accent/700, языки грузятся по требованию). Визуальные эталоны и ручной просмотр снимков пропущены по решению пользователя. Не сделано по Figma: перетаскивание мышью в очереди Prompt Input (только клавиатура); иконок thumbs-up/down и робота нет в lucevias, стоят замены.

Chat Message, Chat Message Actions, Chat Conversation, Chat List View, Chat Loader, Chat Attachment, Chat Source, Chat Tool, Chain of Thought, Prompt Input, Prompt Suggestion, Markdown, Code Block, Text Shimmer. Зависят от Avatar, Card, Popover и Scroll.

## Фаза 10. Шаблоны документации

**Статус: сделано.** В Figma раздел Templates — шаблон документации компонента (Documentation kit, Specs, Guidelines, Accessibility), а не экраны продукта. По нему сделаны блоки документации в `.storybook/blocks.tsx` (Hero, DocTabs, Section, TokenTable, MeasureTable, KeyTable, Callout, Frame, DoDont, ContrastPairs с живым расчётом контраста), и все 131 страница документации переведены на шапку и вкладки Specs / Guidelines / Accessibility. Значения токенов взяты из кода компонентов. Нет из Figma: иллюстрации анатомии с выносками и размерами, оверлей зон касания, APCA — в Figma уже готовы (Documentation kit), осталось перенести в блоки, см. F.1. Экраны продукта (дашборд, чат, настройки) из готовых компонентов можно собрать отдельно.

## Фаза 11. Исправления после ревью

**Статус: сделано** (кроме решений ниже). Девять системных правил реализованы в общих атомах (поле и HelperText, утилита `nested-radius`, общий трек ручек, перехват кликов в документации, скрытые тестовые истории) и внесены в Definition of Done. Правки компонентов по таблице 11.3 и превью всех страниц документации сделаны; немодальный поповер Date Picker прошёл ревью архитектора (исправлено 9 ошибок фокуса и доступности). Визуальная проверка — за пользователем.

**Ждут решения:**
- ~~Switch: контраст выключенной дорожки ниже 3:1.~~ Решено в Figma: тёмная дорожка `bg/control/off`, см. F.1.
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
| Кнопки | Toolbar: внутренние скругления (правило 2). Pressable Feedback: анимацию Progress sweep заменить на «Hold to publish» (те же пружины stiffness/damping, наши токены и тексты). |
| Формы | Number Field: без разделителя между кнопками и текстом, кнопки залитые с отступами (как Number Stepper With label); если кнопки справа — разделитель есть, но без обрезки и с ровным выравниванием. Number Stepper: ввод до 100, после 99 — «99+». Rating: сердца красные с чёрной обводкой. Rich Text Editor: у верхнего меню ровная граница без тени. Upload: кнопка закрытия Picture Card по дизайну, без белой зоны внутри прогресса. |
| Выбор | Transfer: стрелки перепутаны (вправо — в правый список), состояния консистентные, меньше скруглений и отступов. Tag Group (Removable): отступ над кнопкой удаления равен отступу справа. Select Multiple: выпадающий список и состояния. List Box Small: отступ между пунктами. Combo Box: кнопка очистки соразмерна шеврону. Cascader: наведение на последний уровень не выбирает пункт. |
| Дата и время | Date Picker: фокус остаётся в поле после открытия календаря. Calendar: недоступные даты просто disabled, без зачёркивания. Time Picker (Quarter hours): выпадашка по содержимому, без пустоты. Agenda: перетаскивание событий мышью с превью места вставки. |
| Цвет | Color Swatch Picker: без обводки у самих цветов. Color Field: правило 4. Color Area и Color Slider: правила 3 и 9. |
| Навигация | Tabs (With icons): плавная анимация индикатора без рывков. Stepper: разделительная линия выровнена одинаково во всех вариантах. Segmented Control: убрать разделители в With icons and separators, анимация не играет сама, текст активного сегмента в disabled тоже приглушён. |
| Оверлеи | Popover, Popconfirm, Hover Card: стрелка сломана при размещении слева и справа. Sheet: новая аккуратная кнопка закрытия, у ручки нет синей рамки. Иконка закрытия: заменить на более аккуратную во всей системе (только её). Drawer: только слева и справа, со скруглениями и отступом от краёв экрана. Notification: проработать место появления; жёлтый залитый — с белой цифрой. Toast: стопка, чтобы показывать больше трёх. |
| Отображение данных | Accordion (Bordered): без разделителя после последнего пункта. Badge: жёлтый залитый с белым текстом и иконкой. Kbd: без тени, с обводкой. Data Grid: в Sticky header скролл не заходит под заголовок; в Pinned починить обрезку и разделители. KPI Group: график не вылезает. Item Card (Group variants): ховер. Map: ховер кнопок. Kanban: без ручки перетаскивания, перетаскивание остаётся. List View: у выделенного пункта нет разделителей. |
| Раскладка | Resizable: иконка в ручке строго по центру. Scroll: полоса не наезжает на контент. Surface: текст в примерах по центру. |
| AI | Chat Conversation: пересобрать страницу, разные аватары в примере. Chat Message (Streaming, Loading): строка выровнена по аватару. Chain of Thought: обрезка контента и выравнивание. Chat Tool: правила 8 и превью. Prompt Input: фокус меньше; кнопка отправки синяя, как в Figma; перетаскивание мышью в очереди. Chat Message Actions: повторяющиеся истории. Text Shimmer: перенести в раздел «Анимация». |

### 11.4. Решения и проверки

- **Switch:** решено — дорожка темнее (`bg/control/off`), см. F.1. Осталось перенести в код.
- **Иконки:** в lucevias нет thumbs up/down, робота, Wrench, Sparkle, Translate, Quote; сейчас стоят замены.
- **Документация:** сверить с Figma строки токенов, выведенные из классов (Navbar, Sidebar, Stepper, Tabs, Floating TOC, Avatar) и значения без токена в Figma (серии графиков, `noda/neutral/*`). Иллюстрации анатомии, оверлей зон касания и APCA — передано в чат Figma.
- **Визуальные эталоны:** после исправлений прогнать `npm run test:visual` (для фаз 8–10 эталонов нет).

## Фаза 12. Новые компоненты

**Статус: начата.** Сделаны по Figma (Figma → код → документация): Bubble (+ Bubble Group), Marker, Checkpoint, Confirmation, Trace, Context. Решения пользователя: кнопки Noda sm 32 px, текст P2 14/20, цвета из токенов Noda.

Уже закрыто нашими компонентами: Disclosure, Data Grid, Modal, Empty State, Item Card и List Item, Scroll, Toggle Button, Image, Chat Conversation, Chat Attachment, Chat Source, Prompt Suggestion, Chat Tool, Chain of Thought.

| Порядок | Компоненты |
|---|---|
| 1. Из ревью | Bubble (пузырь сообщения с реакциями и группой), Trace (список шагов со статусами, сворачиваемые детали), Checkpoint (точка возврата в диалоге), Confirmation (подтверждение перед запуском инструмента), Context (заполненность контекстного окна: Hover Card + Progress), стопка Toast |
| 2. Базовые | Menubar, Navigation Menu, Marker (разделитель-метка в ленте), Typography (заголовки, абзацы, списки, цитаты по токенам), Field (общая обёртка поля: подпись, описание, ошибка — для правила 4), Questionnaire, Direction (поддержка RTL) |
| 3. AI | Inline Citation, Model Selector, Plan, Task, Queue (отдельно от Prompt Input), Subagent, File Tree (вариант Tree), Terminal, Stack Trace, Test Results |

Каждый компонент сначала появляется в Figma (страница со Specs, Guidelines, Accessibility), потом в коде по Definition of Done.

## Фаза 13. Анимация

Отдельный раздел «Анимация» в документации: Text Shimmer (перенос из AI), Pressable Feedback, Hold to publish. Каждая анимация сначала делается в Figma, в инструменте анимации (timeline) файла Noda UI, а код повторяет её тайминг и easing; внешние образцы (Hold to publish, Goo thinking, Word roll, Pull to refresh, File drop) — исходные данные для анимации в Figma. Общие пружины и длительности — из токенов motion; всё уважает reduced motion.

## Фаза F. Работа в самой Figma

Всё, что меняется в файле Noda UI в Figma. Ведут отдельные сессии Claude: **variables**, **components**, **component docs**, **animations**. В файл ничего не пишется, пока пользователь не одобрит план сессии. Код догоняет Figma по правилу «Синхронизация с Figma» ниже.

### F.1. Сделано в Figma — перенести в код

- ✅ **Switch:** выключенная дорожка теперь `bg/control/off` (Light `neutral/500` #64748b, Dark `neutral/400` #94a3b8): 4.76:1 и 6.96:1 на `bg/primary`, не ниже 4:1 на остальных фонах. Disabled остаётся светлым. В коде: токен `--bg-control-off`, дорожка Switch во всех состояниях, кроме disabled. **В коде сделано 2026-12-14.**
- **Documentation kit** (закрывает пробел фазы 10), образец — шаблоны Specs и Accessibility на Card:
  - `Anatomy callout`: маркер 24 px `bg/status/info`, выноска 1 px, точка привязки 8 px с кольцом 2 px `bg/primary`, направления Top/Right/Bottom/Left; точка ставится на край элемента, номера совпадают с легендой.
  - `Measurement`: линия 1 px `magenta/500` с засечками 12 px, плашка «значение + токен» (токен с прозрачностью 80%); отступы — `Spacing area` (заливка маджента 16%).
  - `Touch target`: Size 44/24 × Result Pass/Fail, пунктир 1 px (4/3) success/danger, заливка subtle 70%, тег «44 × 44» / «Below 44 × 44». 44 — норма для касания, 24 — минимум для плотного UI при отступе 24 px.
  - `Contrast pair`: назначение, тема, порог рядом со значением, `Kind=Non-text`. WCAG 2.2 AA блокирует релиз (текст 4.5, крупный текст 3, UI 3), APCA — рекомендация (Lc 75 / 60 / 45 / 30), показывается |Lc| целым числом, WCAG — `16.4 : 1`; полупрозрачный цвет сначала накладывается на фон.
- **Motion:** 11 стилей анимации `Motion/*` (Tooltip, Popover, Modal, Drawer — in/out, Reduced fade in/out, Loader spin) и живая страница Motion — эталон таймингов для фазы 13.
- **Переименования:** Combo Box, List Box, Date Picker, Time Picker, Color Picker, Color Swatch Picker, Alert Dialog, Scroll Shadow, Close Button — сверить заголовки страниц в Storybook.
- **Токены:** коллекция `radius` скрыта от публикации, добавлен `radius/1`; прогнать `npm run tokens:check`.
- ✅ **Status Line** (новый, фаза 14): `Type = offline | updating | stale`, свойства `Text`, `Action` (Link md, выкл. по умолчанию). Иконка 16 `icon/secondary` (wifi-slash / Spinner sm / clock-counter-clockwise), текст `Paragraph/P2` `text/secondary`, gap `spacing/8`. `role="status"`, `aria-live="polite"`, иконка `aria-hidden`. Заменяет ручную строку в паттерне 5.4. Замечание: `text/link/default` в Dark — 5.8:1, но APCA Lc 43 (ниже Lc 75). **В коде сделано 2026-12-14.**
- ✅ **Empty State** (фаза 14): `Type = success` (check-circle, иконка `icon/status/success` на `bg/status/success-subtle`, «Payment sent» / Done · View receipt) и `Size = fullscreen` (только `Surface = none`; 390 × высота экрана, содержимое по центру по вертикали, поля `spacing/24`, кнопки столбиком во всю ширину, главная сверху). 70 вариантов вместо 54. В коде: `variant="success"`, `size="fullscreen"`; паттерн 5.5 перевести на компонент. **В коде сделано 2026-12-14.**
- ✅ **Tab Bar Item** (фаза 14): булево `Notification` (выкл.) + открытый вложенный Notification `Color=danger, Size=sm`; по умолчанию точка 8 px, `Content=label` даёт счётчик («3», «99+»). Бейдж в правом верхнем углу иконки (x 14, y −6 от иконки 24). 28 экземпляров в файле проверены — подмены иконок и подписи не сбились. Совпадает с пропом `notification` в коде; доступность: бейдж `aria-hidden`, число в подписи ссылки («Chats, 3 unread»). **В коде сделано 2026-12-14.**
- ✅ **Sheet** (фаза 14): `Detent = fit` для attached и inset — высота по содержимому (Hug), не больше 760; слот сохраняет содержимое при переключении с medium. 6 вариантов. В коде: `detent="fit"` (height: auto; max-height как у large). **В коде сделано 2026-12-14.**

- ✅ **Правки пользователя в Figma 2026-12-14 (комментарии и без) — перенесены в код:**
  - Trend Chip «обновил отступы»: md 28 px высотой; lg — 8 слева (у иконки), 12 справа.
  - Badge «синий нужен тоже»: новый `Color = info` (soft, solid, outline на `status/info`) → `color="info"`. `accent` — чёрный нейтральный акцент, `info` — информационный статус.
  - Alert Dialog «а это уже статусы»: `Status = default` снова на `bg/status/info-subtle` + `icon/status/info` (кнопка действия остаётся accent).
  - Color Slider «обновление»: бегунок 32 × 22, на 1 px внутри дорожки 24.
  - Rich Text Editor «нужен фейд»: панель в одну строку, прокручивается вбок и затухает у обрезанного края (ScrollShadow).
  - Без комментариев, найдено сверкой токенов: `shape/toolbar/container` 16 → 20; `avatar/container/20` и `/24` 4 → 8; `color-thumb/container` 10 → 80 (пилюля); `color-swatch/color/sm` 4 → 8, `/lg` 12 → 8.
  - Аудит отступов 2026-12-14 (206 страниц): размерный токен не того размера был только в Color Field lg (растянутый Swatch sm) и в Color Picker — исправлено в Figma (Swatch md; скругления по размеру). `color-thumb/container` ссылался на `spacing/80` вместо `radius/80` — исправлено.
  - [x] Отступы вне шкалы — решено 2026-12-14: добавлены `spacing/28` (Tree Item) и `spacing/44` (Nav Item уровня 2), остальное подогнано под шкалу и привязано к токенам (252 поля): 7/9/10 → 8, 6 → 8 (Inline Select → 4), 14 → 16, 22 → 20, 3 → 4. В коде: FAB sm p-8, Bubble px-8, Chain of Thought и Subagent gap-8, Confirmation 16, Model Selector 8, Trace ml-8.
  - [ ] Model Selector: отступы 222 и 319 px — позиционирование через padding, переделать. `spacing/28` и `spacing/44` стоят в конце коллекции spacing — переставить вручную (API порядок не меняет).
  - [ ] Решить: Color Field md — Swatch sm растянут до 20 px, а у Color Swatch нет размера 20.
- **Bottom Action Bar** (новый, фаза 14): `Layout = single | stacked | side by side`, булево `Fade` (вкл.), кнопки — открытые экземпляры Button lg (`Primary action`, `Secondary action`). Затухание 24 px `bg/secondary` → прозрачный, поверхность `bg/secondary`, отступы 16 / 8 / 36. Код уже есть; расхождения: в Figma значение `side by side`, в коде `side-by-side`; `Fade` в Figma ↔ `hideFade` в коде (инверсия) — оставить, описано в Specs.
- ✅ **Pull to Refresh** (новый, фаза 14): `State = pulling | ready | refreshing`, один размер 40. Круг `bg/primary` + `Elevation/Level 2`; кольцо 2 px: дорожка `border/primary`, прогресс `icon/primary` (в pulling 60 %, в коде — по ходу жеста 0–100 %, проп `progress`); стрелка `arrow-down` 20 (`icon/secondary`, в ready повёрнута, `icon/primary`); refreshing — Spinner md accent. Порог 64 px. Код: `src/components/PullToRefresh` + `PullToRefreshIndicator` (2026-12-15; только тач, `role="status"` «Updating»).
- ✅ **Responsive Dialog** (паттерн, фаза 14): страница только с Guidelines — Modal md ≥ 768, Sheet attached `Detent=fit` < 768, одна разметка содержимого. Набора компонентов нет намеренно. Код: `ResponsiveDialog` (2026-12-15) — одна разметка, `title`, `description`, `footer`.
- ✅ **Phone Field** (новый, фаза 14): набор `Phone Field` (`Size = sm | md | lg`) = открытый вложенный Input Group (`Variant`, `State`, `Filled`, `Label`, `Value`, `Helper Text`) + в `Slot start` новый `_Country Select` (Input Addon `Type=select` + флаг; свойства `Flag` — Instance Swap, `Code` — текст). Флаги — страница «• Flags» (оформлена как «• Icons»: секция, каталог, карточки): 271 компонент `Flag / <Country>`, квадрат 24 × 24, набор пользователя (2026-12-14, заменил мои 48 упрощённых); в чипе флаг 16 (sm) или 20 (md/lg) со скруглением 4. Пример: список стран (Search Field + List Item, флаг в Leading, код в Meta). Код: `src/components/PhoneField` (2026-12-15): `country` по ISO, маска в плейсхолдере и при вводе (25 стран), `type="tel"`, `autocomplete="tel-national"`, вставка «+44 …» меняет страну, список стран — Popover / Sheet с поиском; 244 страны, флаги грузятся по одному (`Flag`).
- ✅ **Passcode** (новый, фаза 14): `State = default | error | success | locked`, свойства `Title`, `Biometric`, `Forgot`; вложенный `Dots` открыт (`Length = 4 | 5 | 6`). Части: `_Keypad Key` (`Type = digit | biometric | delete | empty` × `State = default | pressed | disabled`, круг 72 `bg/secondary`, цифра Header/H2, нажатие `bg/tertiary`), `_Passcode Dot` (`empty | filled | error | success`, 12), `_Passcode Dots`. Строка сообщения держит место во всех состояниях (без прыжков). Shake в Figma не анимирован — описан в Specs: 3 цикла ±8 px, `duration/slower`, `easing/standard`; при `prefers-reduced-motion` не играть. Контраст (Light): цифра 13.9 : 1, текст ошибки 5.6 : 1, точки ошибки 5.6 : 1 и успеха 4.7 : 1. Код: `src/components/Passcode` (2026-12-15; цифры и Backspace с клавиатуры, shake только при разрешённом движении).
- ✅ **Photo Grid** (новый, фаза 14): `Count = 1–5`, свойства `More` + `↳ More` («+12» на последней плитке поверх `bg/scrim`, текст `text/inverse`, плитка закреплена в Light-режиме). Плитки — Image с радиусом 0, зазор `spacing/2`, внешние углы `radius/16` с обрезкой. Ширина 358; раскладки: 1 — 4:3, 2 — два квадрата, 3 — большая слева и две справа, 4 — 2 × 2, 5 — 2 + 3. Код: `src/components/PhotoGrid` (2026-12-15).
- ✅ **Image Viewer** (новый, фаза 14): `Platform = mobile | desktop`, свойства `Counter`, `Caption` + `↳ Caption`, `Arrows`. Всегда тёмный: набор закреплён в Light-режиме коллекции semantic → фон `bg/inverse`, текст и иконки `text/inverse`, `icon/inverse` (15.1 : 1). Новый `_Viewer Button` (md 40 / lg 48, подложка — слой `icon/inverse` с прозрачностью 16 %: у заливки с переменной прозрачность краски не наследуется экземплярами). Код: `src/components/ImageViewer`, там же `ViewerButton` (2026-12-15; Esc, ← →, свайп, возврат фокуса; зум щипком, двойным нажатием и клавишами + − 0).
- ✅ **Audio Player** (новый, фаза 14, раздел MEDIA): `State = idle | playing | paused | loading`, свойства `Title`, `Menu`. Icon Button primary md (play/pause, pending при loading) + заголовок P2 Medium + Progress Bar sm (трек `border/default`, indeterminate при loading) + время P3 `text/secondary` + ghost-меню. Фон `bg/secondary`, `radius/16`, `spacing/12`, высота 64. Код: `src/components/AudioPlayer`, там же общие `MediaSeekBar`, `formatMediaTime` (2026-12-15).
- ✅ **Video Player** (новый, фаза 14, раздел MEDIA): `Controls = visible | hidden`. Постер — Image 16:9, `radius/16` с обрезкой; при visible — `bg/scrim` 60 %, `_Viewer Button` lg (play) и md (fullscreen), время P3 Medium, Progress Bar sm в `icon/inverse` (трек 32 %); при hidden — линия прогресса с отступом 12 над мягким затемнением снизу (слой `color/neutral/800` 60 %, плавное затухание маской), чтобы её было видно на светлом кадре. Трек прогресса — отдельный слой `Rail` (`icon/inverse`, прозрачность слоя 32 %), у трека в Progress Bar заливка снята: прозрачность краски с переменной не наследуется экземплярами. Закреплён в Light-режиме, чтобы контролы были белыми. Код: `src/components/VideoPlayer` (2026-12-15; Space, ← →, F, M; субтитры через `<track>` в children).

### F.2. Переменные (сессия variables)

Аудит сделан; P1–P4 выполнены 2026-12-15 (одобрено пользователем), `tokens.css` синхронизирован.

1. ✅ **P1. Описания** — у всех 445 переменных (2026-12-15).
2. ✅ **P2. Примитивы `radius/6`, `/10`, `/14`** — добавлены, 14 переменных `shape` (Default) стали алиасами (2026-12-15). Остались значения не по шкале: `input-addon/container` = 15, `carousel-dot/container` = 3 — решить с сессией components.
3. ✅ **P3. `chart/series-1…6` → алиасы** (2026-12-15): Light blue/500, orange/400, teal/500, indigo/500, lime/500, magenta/400; Dark blue/400, orange/300, teal/300, indigo/400, lime/300, magenta/300. Teal и lime взяты 500, а не 400: у 400 контраст 2.9:1, нужно ≥ 3:1. Цвета графиков немного сдвинулись.
4. ✅ **P4. Typography скрыта намеренно** — 16 из 17 текстовых стилей привязаны к её переменным; не трогаем.
5. **P5. Плотность (Compact / Default / Comfortable)** — отложено: нужна схема как у `shape` (токены на компонент), предложить отдельно.
6. **Имена в `shape`:** `segment/*` рядом с `segmented-control/*`; AI-компоненты без префикса (`context`, `trace`, `confirmation`, `bubble`, `stack-trace`, `inline-citation`, `model-selector`) — решить при следующей ревизии.
7. **Основной цвет — чёрный, а не синий info (решение пользователя 2026-12-14).** В Figma сделано: пользователь заменил шкалу `neutral` (#fff…#171717); заведены `bg/accent`, `bg/accent-subtle`, `bg/accent-muted`, `bg/state/accent-hover`, `bg/state/accent-pressed`, `text/accent`, `icon/accent`, `border/accent` (Light `neutral/900`, Dark `neutral/50`; subtle 100/800, muted 200/700, hover 800/200, pressed 700/300). Все компоненты, где info был основным цветом (кнопки, FAB, чекбоксы, радио, свитчи, слайдеры, вкладки, выбранные пункты, каретка, календарь, прогресс, Notification/Spinner `Color=accent` и др.), перепривязаны на `accent`. Синий info остался только у статусов: Alert, Badge, документация. Текст на заливке — прежний `text/on-color`.
   - [x] **Код (2026-12-14):** `tokens.css` синхронизирован с Figma (шкала neutral, 8 accent-токенов, `border-focus` и `state-selected` нейтральные). В 51 файле `*-status-info*` / `state-info-*` → accent; info остался только в Alert. Обводка выбранного у Checkbox/Radio Button и зоны перетаскивания (Upload, Chat Attachment) → `border-accent`; сердце Rating, PDF в Chat Attachment, токены command/file в Prompt Input → палитра `accent-*`; линия «сейчас» в Agenda → `bg-accent`; ссылки в Rich Text Editor → `text-link-default`; Markdown ссылался на несуществующую `--color-status-info` → `--background-color-accent`. Action Bar `inverse`: Delete — красный ghost (`text-status-inverse-danger`).
   - Полный аудит 2026-12-14 (все страницы, включая экземпляры и сцены): статусные токены (`status/*`, `state/info|success|danger|warning-*`) остались только там, где есть статус по смыслу: ошибка и invalid, опасное действие (danger-кнопки, «Hold to delete», удаление в меню), online/busy/away, тренд, прогресс и метр со статусом, обязательное поле, счётчик непрочитанного, Alert, Badge и Notification нужного цвета, документация. Снято со статусов: ручные синие переопределения в экземплярах (Toggle Button, Toolbar, Tree, Timeline, Cascader, List Box и др.); обводки выбранного (Checkbox/Radio Button, Card, Dropzone drag over) → `border/accent`; Badge `Color=accent` → accent; линия «сейчас» в Agenda → `bg/accent`; сердце в Rating → `accent/red/500`; цвет типа файла в Chat Attachment и Prompt Input Token → палитра `accent/*`; дуотон иконок → `bg/accent-muted`.
   - `border/focus` теперь нейтральный (Light `neutral/900`, Dark `neutral/50`): кольца фокуса и рамки полей в фокусе чёрные; у кольца зазор 2 px `bg/primary`, поэтому на чёрной кнопке его видно.
   - [x] Ссылки (`text/link/*`) и `icon/illustration` остаются синими — решено 2026-12-14. Alert `Status=accent` оставлен синим как информационный статус.
8. [ ] `spacing/28` и `spacing/44` стоят в конце коллекции — перетащить вручную в панели Variables (Plugin API порядок не меняет).

### F.3. Компоненты (сессия components)

Аудит готов 2026-12-04 (только чтение, ~160 страниц). Подробности: `side-session-notes/.../components-audit.md`. Шаги 1–4 ждут одобрения пользователя.

- [ ] 1. Порядок размеров `sm → md → lg` в 14 наборах: Breadcrumbs, Breadcrumb Item, Breadcrumb Separator, Pagination, Pagination Item, Accordion Item, Dropzone, File Item (`md/sm`); Stepper, Step, Timeline, Timeline Item, Tree, Tree Item, Command (`md/sm/lg`).
  - Через Plugin API невыполнимо (2026-12-15): порядок значений варианта не меняется ни слоями, ни переименованием. Перетащить значения Size вручную в панели свойств каждого набора. У Breadcrumbs после проб свойство Size стоит после Slot.
- [x] 2. Карточки контраста (14 на страницах компонентов: Button 4, Icon Button 4, Link 2, Spinner 2, Close Button 1, Kbd 1): иконкам и индикаторам — Kind Non-text, Use по смыслу, 3:1 / Lc 45; текстовым — конкретный Use вместо «Body text». — сделано сессией docs в F.4 (2026-12-15).
- [x] 3. Повторяющиеся слоты: `Item 1…N` в Segmented Control (×10), Command (×7), Item Card Group (×8), Checkbox Button Group и Radio Button Group (×2); имена по роли в Kanban Card (`Slot`/`Slot2`); убрать 99 открытых вложенных `↳ Slot` в Timeline Item. Одиночный `Slot` (~35 наборов) оставить как соглашение. — сделано 2026-12-15: пустые `Slot` удалены (122 свойства), Kanban Card `Slot2` → `Label`, Timeline Item: 97 пустых `↳ Slot` удалены, 2 рабочих → `↳ Content` (объединить в одно через API нельзя).
- [x] 4. Имена текстовых свойств: `Count value`, `Label text`, `Value text`, `Prefix text`/`Suffix text`, `Icon text` → схема `↳ X` при парном переключателе; `Helper Text` → `Helper text` (~15 наборов). — сделано 2026-12-15: `↳ Count`, `↳ Label`, `↳ Prefix`/`↳ Suffix`, `Helper text` в 15 наборах; `Value text` (Meter, Progress) и `Icon text` (Table Cell) оставлены. Код менять не нужно.
- [ ] 5. Отложено, отдельное решение: облегчить Table — не нужно (решено 2026-12-14); Chip (495 вариантов). Select (240) оставлен по решению пользователя.
- [ ] 6. Из ревью кода (ещё не проверено в Figma): размер иконки Close Button, цвет текста Badge warning, семантический токен «warning strong» для жёлтых Badge и Notification, disabled у Color Area и Color Slider.
  - [x] Close Button: иконка 16 / 20 / 20, как в коде (2026-12-15).
  - [x] Color Area и Color Slider: `State=disabled` 50 % в Figma и `data-disabled:opacity-50` в коде (2026-12-15).
  - [x] Badge solid и Notification primary warning (2026-12-15): новая переменная `bg/status/warning-strong` (yellow/500 в обеих темах), текст `color/neutral/50`, 5.07:1. В коде `bg-status-warning-strong`. В Figma привязано: Badge solid (2 варианта), Notification primary (6).
  - [ ] Решить: добавить `text/on-warning-strong` (белый в обеих темах), чтобы текст не ссылался на примитив. `text/on-color` в Dark тёмный (3.54:1), не подходит.
  - [ ] Code syntax в Figma у semantic — `var(--bg-status-…)`, а в tokens.css `--background-color-status-…`. Выровнять.
- Не в зоне компонентов: на странице • Colors карточки контраста для одной пары расходятся (13.5 и 7.7; 10.1 и 5.1); страницы Motion пустые.

#### F.3.1. Компоненты фазы 14 (план, ждёт одобрения пользователя)

Порядок: P1 — 1, 9, 10 + 12, 11, 3, 2, 4; P2 — 5, 6, 7, 8. Каждый компонент: страница в своём разделе, Specs / Guidelines / Accessibility из Documentation kit, только семантические токены и `shape`/`radius`, собирается из экземпляров существующих компонентов. Имена свойств и размеров — как в файле (`sm/md/lg`, значения вариантов строчными, `↳ X`). Состав существующих наборов проверен в Figma 2026-12-14. Готовый компонент → строка в F.1.

- [x] **1. Status Line** (FEEDBACK) — сделано 2026-12-14, страница «Status Line» после Spinner. Строка Hug: иконка 16 + текст P2 `text/secondary`, необязательная ссылка-действие («Обновить»). `Type = offline | updating | stale`; у Updating вместо иконки Spinner xs. Свойства: `Type`, `Text`, `Action` + `↳ Action`. Accessibility: `role=status`, контраст текста 4.5:1, иконки 3:1.
- [x] **9. Empty State: success и fullscreen** — сделано 2026-12-14. Сейчас 54 варианта (Type 6 × Size sm/md/lg × Surface 3). `Type = success` (+9 вариантов). `Size = fullscreen` — только с `Surface = none` (+7), кнопка во всю ширину на телефоне; полную матрицу не строить. Итого 70.
- [x] **10 + 12. Tab Bar Item: уведомление, паритет с кодом** — сделано 2026-12-14. Сейчас 2 варианта: `Label`, `Icon`, `Selected`. Добавить булево `Notification`; иконку обернуть в Notification Anchor (top-right), внутри экземпляр Notification `Color = danger`, `Size = sm`, вложенные свойства открыты наружу: `Content = label/dot`, `Label` («3», «99+»). Новых вариантов нет. Соответствует пропу `notification` в коде (число → счётчик, свыше 99 — «99+»; `true` → точка).
- [x] **11. Sheet: Detent = fit** — сделано 2026-12-14. Сейчас `Detent = medium/large` × `Variant = attached/inset` (4 варианта). Добавить `fit` (высота Hug, max = large) → 6 вариантов. Пример: лист действий из двух строк.
- [x] **3. Bottom Action Bar — новый компонент, а не свойство Action Bar** — сделано в Figma 2026-12-14, страница «Bottom Action Bar» после Action Bar. В коде `BottomActionBar` (`layout`, `hideFade`), `Screen` в паттернах собран на нём (2026-12-14). В Figma Action Bar — это панель массовых действий (`Count`, `Variant = default/inverse`, `Attached`), у неё другое назначение. Bottom Action Bar: затухание сверху (градиент `bg/secondary` → прозрачный, 24), слот кнопок (главная — Fill, вторичная по желанию), отступ снизу под safe-area (токен из Layout; если его нет — запросить у сессии variables). `Layout = single/stacked/side by side`. Пример поверх длинного списка. Решено пользователем 2026-12-14: отдельный компонент.
- [x] **2. Responsive Dialog** — сделано 2026-12-14: страница «Responsive Dialog» после Modal, только Guidelines (схема двух брейкпоинтов, таблицы, Do/Don’t, плашка «Not a component set»). Новый визуал не нужен. Страница Guidelines: Modal ≥ 768, Sheet < 768, одна разметка содержимого; схема двух брейкпоинтов из экземпляров Modal и Sheet. Набора компонентов нет — описать это на странице, чтобы аудит не считал пробелом.
- [x] **4. Pull to Refresh** (FEEDBACK) — сделано 2026-12-14, страница «Pull to Refresh» после Status Line, один размер 40. Круг 40 `bg/primary` + тень `elevation`, внутри Spinner/стрелка. `State = pulling | ready | refreshing`; Pulling — дуга прогресса, Ready — стрелка повёрнута. Пример под шапкой Navbar. Guidelines: только тач, на десктопе — кнопка «Обновить».
- [x] **5. Phone Field** (FORMS) — сделано 2026-12-14, страница «Phone Field» в FORMS + страница «• Flags» (271 флаг из набора пользователя). Text Field + слот Before: чип страны (флаг, код, шеврон). Список стран — Popover/Sheet со Search Field и List Item. Состояния — как у Text Field. Флаги: набор из 5–10 стран как Instance Swap. Маска показывается в плейсхолдере.
- [x] **6. Passcode** (FORMS) — сделано 2026-12-14, страница «Passcode» после Phone Field. `_Passcode Dots` (4–6 точек) + `_Keypad Key` (цифра / биометрия / удаление) → `Passcode`: `State = default | error | success | locked`. Shake — стилем `Motion/*` (согласовать с сессией animations). Locked — текст с таймером, клавиши disabled.
- [x] **7. Audio Player и Video Player** — сделано 2026-12-15, новый раздел MEDIA (между CHARTS и FEEDBACK), страницы «Audio Player» и «Video Player».
- [x] **8. Photo Grid и Image Viewer** — сделано 2026-12-14, страницы «Photo Grid» и «Image Viewer» (после Image) в DATA DISPLAY. Photo Grid: `Count = 1 | 2 | 3 | 4 | 5`, на последней плитке «+N», плитки — Image, Grid Auto Layout. Image Viewer: полноэкранный, фон `bg/overlay`, Close Button, счётчик «3 / 12», стрелки на десктопе.

Решения приняты: медиа — новый раздел MEDIA. (Размер Pull to Refresh — один, 40; флаги — набор пользователя, 271 страна.)

### F.5. Code Connect (Figma → код)

- [ ] Заблокировано (2026-12-15): файл на тарифе Figma Pro, Code Connect работает только на Organization или Enterprise. Библиотека Noda UI в Figma не опубликована (Assets → Publish).
- [ ] Когда будет тариф: шаблоны `<Name>.figma.ts` (не `.tsx`) рядом с компонентами, первая партия — Button, Icon Button, Text Field, Select, Checkbox, Radio Group, Switch, Badge, Tooltip, Alert, Card, Tabs. Делает сессия docs.

### F.4. Документация компонентов в Figma (сессия component docs)

Аудит готов 2026-12-04 (только чтение, ~185 страниц). Подробности: `side-session-notes/.../docs-audit.md`. План ждёт одобрения пользователя.

Состояние: паттерны кита есть только в шаблонах. На страницах компонентов `Anatomy callout` / `Measurement` / `Spacing area` не используются нигде; `Touch target` — только Button, Icon Button, Close Button; контраст на ~150 страницах — таблица (только Light, без порогов, нетекстовые пары вперемешку), `Contrast pair` — на 5 страницах, все `Kind=Text, Use=Body text`.

- [x] **P0. Устаревший текст в доках** (только замена текста, ~95 страниц):
  - [x] `radius/*` → `shape/*` (~76 страниц) по именам из коллекции `shape`.
  - [x] Старые имена (~23 страницы): `CloseButton`, `ComboBox`/`ListBox`, `DatePicker`/`TimePicker`, `ColorPicker`/`ColorSwatchPicker`, `AlertDialog`, `ScrollShadow`. Решить: идентификаторы в колонках кода оставлять или менять.
  - [x] `bg/strong` на Rating, Slider, Scroll — сверить нужный токен с сессией variables. — Slider и Scroll остаются на `bg/strong`: компоненты привязаны к нему (2026-12-15).
- [x] **P1. Accessibility интерактивных компонентов** (~40 страниц: кнопки, формы, выбор, навигация):
  - [x] Кит: у `Contrast pair` нет свойства Theme — добавить вариант `Theme=Light/Dark`.
  - [x] Таблицы контраста → `Contrast pair`, Light и Dark; нетекстовые — `Kind=Non-text`, Use «UI components», 3:1 / Lc 45. Пересекается с F.3 п. 2 (те же карточки на Button, Icon Button, Link, Spinner, Close Button, Kbd) — делает одна сессия, предлагаю docs.
  - [x] `Touch target` вместо текстового списка: Checkbox, Radio, Switch, Avatar, Chip; новый раздел у остальных интерактивных.
  - [x] Separator: пустой раздел Contrast.
- [ ] **P2. Specs ключевых ~15 компонентов:** выноски анатомии + размеры с токенами (Button, Text Field, Checkbox, Radio, Switch, Select, Tabs, Chip, Badge, Avatar, Tooltip, Modal, Alert, Toast, Card). ~75 разделов «Anatomy» сейчас — только Canvas.
  - [x] Anatomy с выносками и легендой на 15 страницах (2026-12-15).
  - [ ] Измерительные выноски (redlines) на всех 15; таблицы Sizes на Select, Tabs, Tooltip, Modal, Alert, Toast, Card.
- [ ] **P3. Остальное:** контраст на неинтерактивных страницах (графики, AI, data display); Do/don't в Guidelines (сейчас ~25 страниц); доки для Blur Crossfade, Gradient Text, Scroll Progress, Voice Capture, Voice Orb (после сессии animations).
- F.4 сделано 2026-12-15 (P0: 168 страниц; P1: 59 страниц). Версии Figma: «Docs F.4: P0 text + P1 contrast pairs», «Docs F.4: touch targets, anatomy, Patterns page»; откат — «Before docs update (F.4)». Найдено для других сессий:
  - [ ] Photo Grid, Audio Player, Video Player в доках на `radius/16` — для них нет shape-токенов.
  - [ ] Modal: Close Button привязан к `radius/16`, а не к shape-токену.
  - [ ] APCA в Dark ниже цели: `text/on-color` на `bg/status/danger` Lc 42; `text/status/danger` на `danger-subtle` Lc 39; `text/link/default` Lc 43.
  - [ ] `text/placeholder` слишком контрастный: 7.8:1 Light, 14.2:1 Dark.
  - [ ] Карточки контраста Primary у Button и Icon Button считают пару на `bg/status/info`, а кнопка уже на `bg/accent` — пересчитать.
- Порядок: P0 целиком → пилот P1+P2 на Checkbox со скриншотами → раскатка.

### F.5. Анимация (сессия animations)

- Ведёт сессия animations (градиенты, текстовые эффекты, голос). Правило фазы 13: анимация сначала делается в Figma (timeline), код повторяет тайминг и easing из токенов motion.
- Лоадеры в компонентах (Spinner, Progress indeterminate, Skeleton, Text Shimmer, Chat Loader) — сначала тест на одном Spinner: доходит ли анимация из мастер-компонента до инстансов.

### F.6. Заблокировано или отложено

- Code Connect и проверка токенов через Variables REST API — нужен тариф Organization / Enterprise.
- Gradient-стили не зависят от темы — так задумано, не трогаем.

## Фаза 14. Развитие по итогам сравнения с ds.niksenges.online

Разбор 2026-12-14: пройдены все 157 страниц витрины (146 компонентов и блоков из реестра, сборки, «Вкус и правила», Движение, Сверка Web и CMP, Changelog, утилиты). Там v31, 166 компонентов, веб (React) + Compose Multiplatform.

**Где Noda сильнее:** исходник в Figma с паритетом свойств; shape-режимы; графики (~15); AI-компоненты; тесты доступности и визуальная регрессия в CI; открытый npm-пакет.

**Где мы слабее, по весу:**
1. Нет слоя паттернов: у них ~80 пронумерованных сборок в 15 разделах («сделай как 1.2») и страница «Вкус и правила», где у каждого принципа указан раунд решения. У нас только компоненты.
2. Мобильная часть слабая: нет диалога, который на телефоне становится листом, pull to refresh, липкого низа с главной кнопкой и затуханием, safe-area и превью «Mobile» на каждой странице.
3. Таблицы: у них конструктор фильтров «и / или», быстрые фильтры чипами, массовые действия с «Вернуть», экспорт CSV/XLSX/JSON, перестановка и меню колонок, загрузка заглушками по типу ячейки, строки списком на телефоне, таблица сравнения.
4. Состояния и обратная связь: Block State (пусто / не нашлось / ошибка / нет сети / успех), Status Line, Snackbar с очередью, статусами и «Вернуть», который копит.
5. Ввод под реальные формы: телефон с выбором страны и маской, пин-пад, экран OTP целиком, поле даты с маской и угадыванием («2340» → 23:40), барабан времени, голосовой ввод.
6. Медиа: аудио- и видеоплеер, мини-плеер, сетка фото, полноэкранный просмотр с жестами, «до / после», просмотр PDF.
7. Процесс: changelog с блоком «Что сделать в проектах» (миграция), устаревшие компоненты остаются обёртками до переезда, на каждое исправление — свой тест-сторож.
8. Движение как система: пресеты по типу (появление, поповер, окно, лист, тост, раскрытие, каскад), таблица «когда двигать» по частоте, словарь терминов, переключатель «Уменьшить движение» на странице.

**Не берём:** Compose Multiplatform (другой стек); банковские и доменные компоненты (Card Bank, Bank Logo, Assistant Character); full-stack модули (авторизация, пуши); декоративные эффекты сверх того, что уже есть в фазе 13.

**Как идёт фаза (решение пользователя 2026-12-14):** новые компоненты сначала делает в Figma сессия **components** (задание отправлено, её план — в F.3, подраздел «Phase 14 components»), код переносит их по F.1. Здесь в коде — только то, что не требует новых компонентов: сборки, процесс, доработки существующих компонентов (код может уметь больше, чем Figma).

### 14.1. Паттерны и принципы (P0) — сделано

`src/patterns/`, раздел Storybook «Patterns»: страница Principles и 24 сборки. Тесты и axe проходят; светлая и тёмная тема, shape-режимы проверены глазами.

- [x] `Patterns/Principles`: правила со ссылками на номера сборок.
- [x] Волна 1 (2026-12-14): 1.1, 1.2; 2.1, 2.2; 3.1; 4.1–4.3; 5.1–5.5; 6.1; 7.1.
- [x] Волна 2 (2026-12-14): 1.3 поиск лупой, 1.4 фильтры чипами под шапкой (один ряд с прокруткой), 1.5 вкладки разделов; 4.4 лист действий, 4.5 лист правки и «Leave without saving?» поверх листа (живой); 5.6 ничего не нашлось, 5.7 «Show N more» (живой); 6.2 выбор одного с ценой справа; 7.2 запись в панели справа (живой). 7.1 стал живым: «Select all 128», экспорт CSV, удаление с «Undo».
- [ ] Волна 3 по мере надобности: шапка «чей это экран» (профиль), лента карточек, лист со списком, онбординг по шагам, запрос разрешения, итог заказа.
- [ ] `Screen` / `Island` (`src/patterns/Screen.tsx`) — только для историй. Если островок с заголовком понадобится в продуктах — свойство `Card`, а не новый компонент.
- [x] Страница Patterns в Figma с теми же номерами (сессия component docs, после одобрения). — сделано 2026-12-15: страница «• Patterns», 25 паттернов 1.1–7.2, только текст; превью экранов нет.

### 14.2. Мобильный слой (P1)
- [x] Tab Bar: `Navbar variant="tab-bar"` + `TabBarItem`. Добавлен `notification` у `TabBarItem` (число → счётчик, 99+; `true` → точка; читалка слышит «Payments 3 new»), история Tab Bar Notifications + тест. В Figma свойства пока нет — передано в сессию components.
- [x] **Sheet по содержимому:** `detents={['fit']}` — высота по содержимому, не больше 760 (Figma `Detent = fit`). 4.4 переведена на fit (240 px вместо 440).
- [x] Responsive Dialog — `ResponsiveDialog` (2026-12-15). Responsive Popover — не делали, нет в Figma.
- [x] Bottom Action Bar — `BottomActionBar`: `layout` single / stacked / side-by-side, затухание 24, низ 8 + safe-area (2026-12-14).
- [x] Pull to Refresh — `PullToRefresh` (2026-12-15).
- ~~Storybook: вьюпорт «Mobile» по умолчанию в историях Playground~~ — не нужно (решено 2026-12-15).

### 14.3. Данные (P1)
Было в `DataGrid`: тулбар, выбор строк с панелью массовых действий, загрузка, пустое состояние, сортировка, ресайз, правка ячеек.
- [x] «Select all N»: `totalCount` + `onSelectAllMatching` — когда выбрана вся страница, в панели кнопка «Select all 128», счётчик переключается на общее число. История Select All And Export + тест.
- [x] Экспорт CSV: `exportValue` / `exportHeader` у колонки, `toCsv` и `downloadCsv` (экспортированы из пакета; файл собирается в браузере, BOM для Excel и кириллицы, экранирование по RFC 4180, юнит-тесты). XLSX не делаем: CSV открывается в Excel, а XLSX — лишняя зависимость.
- [x] Отмена через Toast «Undo» — сборка 7.1 (это поведение продукта, а не компонента).
- [x] Заглушки загрузки по типу колонки: `skeleton?: 'text' | 'number' | 'badge' | 'avatar'`, длина строк меняется от строки к строке (2026-12-14).
- [ ] Панель отбора: фильтр «и / или», быстрые фильтры чипами, меню заголовка колонки, перестановка колонок. Нужен дизайн в Figma (Data Grid › Toolbar).
- [x] Ниже 768 строки списком: `listBelow={768}` у DataGrid — строки становятся элементами List View (заголовок — колонка row header, остальные — «подпись · значение»). Выбор, загрузка, пустое состояние и страницы работают; сортировка, ширина, закрепление и редактирование — только в таблице (2026-12-14).
- [ ] Comparison Table — решить, нужна ли.

### 14.4. Состояния и обратная связь (P1)
Есть: `EmptyState` (no-data / no-results / error / offline / no-access / first-use); `Toast` со статусами, действием и очередью.
- [x] Toast: пауза под курсором и в фокусе и объявление читалкой (`role=alert` внутри `alertdialog`) уже даёт react-aria — проверено по исходникам.
- [x] EmptyState `variant="success"` и `size="fullscreen"` (кнопки столбиком во всю ширину, без подложки) — 5.5 собрана на нём.
- [x] `StatusLine` (`offline | updating | stale`, `action`, `role="status"`) — 5.4 собрана на нём.

### 14.5. Ввод (P2) — ждёт Figma (сессия components)
- [x] Phone Field: страна с флагом, поиск, маска по стране — `PhoneField` (2026-12-15).
- [x] Passcode (пин-пад 3×4) — `Passcode` (2026-12-15). Паттерн экрана OTP — `Patterns/6 Forms › 6.3 Code from SMS` на `InputOtp`: таймер повтора, «Didn’t get the code?» в `ResponsiveDialog`.
- [x] DateField / TimeField: «2340» → 23:40 уже работает из коробки (React Aria переходит к следующему сегменту), проверено 2026-12-14. Барабан времени — по запросу.
- [x] Avatar Stack — это существующий `AvatarGroup`, он совпадает с Figma «Avatar Group» (24/32/40, «+N»); добавлено имя по умолчанию «N people» (2026-12-15). Стек файлов отдельно не делали.

### 14.6. Медиа (P2)
- [x] Audio Player (строка файла) и Video Player — `AudioPlayer`, `VideoPlayer` (2026-12-15).
- [x] Photo Grid и Image Viewer — `PhotoGrid`, `ImageViewer` (2026-12-15): свайп, стрелки, Esc, зум щипком и двойным нажатием (2.5×, до 4×; без анимации при уменьшении движения).
- [ ] Before / After — по запросу.

### 14.7. Процесс — сделано
- [x] Changelog: блок «What to do in your projects» — в Definition of Done (п. 9) и шаблон в `.changeset/README.md`.
- [x] Устаревание: старое имя остаётся обёрткой с `@deprecated` до следующей мажорной версии — в «Версии и устаревание».
- [x] Тест-сторож на каждый исправленный баг — п. 19 Definition of Done.
- [x] Страница `Foundations/Motion`: живое демо длительностей и кривых с переключателем reduced motion, пресеты по компонентам (по реальному коду), «когда двигать», правила, словарь.
- [x] Tooltip на токенах движения: `fast` · `ease-enter`, при reduced motion — затухание `linear` (2026-12-15). Ограничения Animate UI: выход на той же кривой, что вход; смена текста при скольжении — на внутренних таймингах библиотеки.

Каждый новый компонент проходит обычный путь: Figma → код → документация, по Definition of Done.

## Развитие после выпуска

- **Синхронизация с Figma.** Любое изменение в Figma проходит одинаково: выгрузить токены, сравнить таблицы свойств, обновить компонент и документацию, написать заметку о релизе. Расхождения внутри самой Figma фиксируются в Figma, а не обходятся в коде.
- **Версии и устаревание.** Ломающие изменения API — только в мажорной версии. Переименованный или заменённый компонент остаётся под старым именем как тонкая обёртка над новым: `@deprecated` в JSDoc, статус Deprecated в Hero документации, строка миграции в changelog. Удаление — только в следующей мажорной версии.
- **Качество.** Визуальные снимки и автоматические проверки доступности блокируют PR. Раз в квартал — аудит доступности и производительности (размер бандла, лишние ререндеры).
- **Вклад.** Новый компонент или вариант проходит те же шаги, что в Figma (Contribute): проверить, что существующий компонент не решает задачу; собрать на токенах; пройти Definition of Done; статус Beta → ревью → Stable.
