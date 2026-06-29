# HW_01 — NoSQL (MongoDB / Spotify)

## Покроковий запуск

### Що потрібно заздалегідь

- **Python 3.10+** — [python.org](https://www.python.org/downloads/) (Windows: у інсталяторі поставте галочку _Add Python to PATH_)
- **MongoDB Atlas** — безкоштовний кластер і connection string (`mongodb+srv://...`)
- **mongosh** — MongoDB Shell для `.js`-скриптів
- **dataset.csv** — файл датасету Spotify (~114k треків) у корені проєкту

Структура проєкту:

```
HW_01_NoSQL/
├── .env                  # MONGO_URI
├── dataset.csv           # сирий CSV з Kaggle (Spotify)
├── requirements.txt
├── run_mongosh_subprocess.py
├── scripts/
│   ├── 01_load_data.py       # завантаження CSV → tracks_raw
│   ├── 02_transform.js       # трансформація → tracks
│   └── 02_run_subprocess.py  # запуск 02_transform.js
└── queries/
    ├── part2_queries.js
    ├── part3_aggregation.js
    └── part4_indexes.js
```

---

### macOS

#### 1. Клонувати / відкрити проєкт

```bash
cd "/path/to/HW_01_NoSQL"
```

#### 2. Встановити mongosh (якщо ще немає)

```bash
brew install mongosh
mongosh --version
```

Альтернатива: [завантажити MongoDB Shell](https://www.mongodb.com/try/download/shell) вручну.

#### 3. Створити віртуальне середовище Python

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Після активації в терміналі з’явиться префікс `(.venv)`.

#### 4. Налаштувати `.env`

Створіть файл `.env` у корені проєкту:

```
MONGO_URI=mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/spotify?appName=Cluster0
```

Замініть `USER`, `PASSWORD` та хост на свої значення з Atlas. Рекомендується додати `/spotify` перед `?`, щоб база за замовчуванням була `spotify`.

#### 5. Покласти `dataset.csv`

Файл має лежати тут:

```
HW_01_NoSQL/dataset.csv
```

#### 6. Завантажити сирі дані в MongoDB

```bash
python3 scripts/01_load_data.py
```

Очікуваний результат: повідомлення про ~114 000 завантажених документів у колекцію `tracks_raw`.

> **macOS + SSL:** якщо з’являється `CERTIFICATE_VERIFY_FAILED`, у `01_load_data.py` уже використовується `certifi` — переконайтесь, що залежності встановлені (`pip install -r requirements.txt`).

#### 7. Трансформувати дані (`tracks_raw` → `tracks`)

```bash
python3 scripts/02_run_subprocess.py
```

Або через загальний runner:

```bash
python3 run_mongosh_subprocess.py --folder=scripts --file=02_transform
```

Тривалість: кілька хвилин (by batch `insertMany`). У кінці — кількість документів у `tracks`.

#### 8. Запустити запити

```bash
# Частина 2 — find / aggregate
python3 run_mongosh_subprocess.py --folder=queries --file=part2_queries

# Частина 3 — aggregation pipelines
python3 run_mongosh_subprocess.py --folder=queries --file=part3_aggregation

# Частина 4 — explain та індекси
python3 run_mongosh_subprocess.py --folder=queries --file=part4_indexes
```

У терміналі з’являться секції `=== Query N ===` з результатами у форматі JSON.

#### 9. (Опційно) Запуск mongosh напряму

```bash
export MONGO_URI=$(grep MONGO_URI .env | cut -d= -f2-)
mongosh "$MONGO_URI" --file queries/part2_queries.js
```

---

### Windows

#### 1. Відкрити проєкт

**PowerShell** або **Command Prompt**:

```powershell
cd C:\path\to\HW_01_NoSQL
```

#### 2. Встановити mongosh

1. Завантажте [MongoDB Shell for Windows](https://www.mongodb.com/try/download/shell)
2. Встановіть і перезапустіть термінал
3. Перевірте:

```powershell
mongosh --version
```

Якщо `mongosh` не знайдено — додайте папку встановлення до змінної середовища **PATH** (наприклад, `C:\Program Files\mongosh\`).

#### 3. Створити віртуальне середовище Python

**PowerShell:**

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

**Command Prompt (cmd):**

```cmd
python -m venv .venv
.venv\Scripts\activate.bat
pip install -r requirements.txt
```

> Якщо PowerShell блокує активацію, виконайте один раз:
> `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser`

#### 4. Налаштувати `.env`

Створіть файл `.env` у корені проєкту (можна через Блокнот):

```
MONGO_URI=mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/spotify?appName=Cluster0
```

#### 5. Покласти `dataset.csv`

```
C:\path\to\HW_01_NoSQL\dataset.csv
```

#### 6. Завантажити сирі дані

```powershell
python scripts/01_load_data.py
```

#### 7. Трансформувати дані

```powershell
python scripts/02_run_subprocess.py
```

або:

```powershell
python run_mongosh_subprocess.py --folder=scripts --file=02_transform
```

#### 8. Запустити запити

```powershell
python run_mongosh_subprocess.py --folder=queries --file=part2_queries
python run_mongosh_subprocess.py --folder=queries --file=part3_aggregation
python run_mongosh_subprocess.py --folder=queries --file=part4_indexes
```

#### 9. (Опційно) mongosh напряму

**PowerShell:**

```powershell
$env:MONGO_URI = (Get-Content .env | Where-Object { $_ -match "^MONGO_URI=" }) -replace "^MONGO_URI=", ""
mongosh $env:MONGO_URI --file queries/part2_queries.js
```

---

### Порядок перевірки (обидві ОС)

| Крок | Команда                                                                      | Що перевіряється                           |
| ---- | ---------------------------------------------------------------------------- | ------------------------------------------ |
| 1    | `python scripts/01_load_data.py`                                             | Колекція `spotify.tracks_raw` (~114k docs) |
| 2    | `python scripts/02_run_subprocess.py`                                        | Колекція `spotify.tracks` (~114k docs)     |
| 3    | `python run_mongosh_subprocess.py --folder=queries --file=part2_queries`     | Find + aggregate запити                    |
| 4    | `python run_mongosh_subprocess.py --folder=queries --file=part3_aggregation` | Aggregation pipelines                      |
| 5    | `python run_mongosh_subprocess.py --folder=queries --file=part4_indexes`     | `explain()` + індекси                      |

### Типові проблеми

| Проблема                             | Рішення                                                                                |
| ------------------------------------ | -------------------------------------------------------------------------------------- |
| `mongosh: command not found`         | Встановити mongosh і додати до PATH                                                    |
| `CERTIFICATE_VERIFY_FAILED` (Python) | `pip install certifi` (вже в `requirements.txt`)                                       |
| `FileNotFoundError: dataset.csv`     | Покласти CSV у корінь проєкту                                                          |
| Немає виводу від mongosh             | Скрипти використовують `printjson()` — перезапустіть через `run_mongosh_subprocess.py` |
| `MONGO_URI` не знайдено              | Перевірити файл `.env` у корені проєкту                                                |
| IP не дозволено в Atlas              | Atlas → Network Access → Add Current IP Address                                        |
| Порожні результати запитів           | Спочатку виконати кроки 1–2 (load + transform)                                         |

---

## Теоретичні питання

### 1. Чому аудіо-характеристики винесені в окремий об’єкт `audio_features`, а не зберігаються плоско?

У нашій схемі (`scripts/02_transform.js`) поля `danceability`, `energy`, `tempo` тощо згруповані в піддокумент `audio_features`, а метадані треку (`track_name`, `artists`, `popularity`) залишаються на верхньому рівні.

**Переваги вкладення:**

- **Логічне групування** — усі числові характеристики звуку утворюють один семантичний блок, відокремлений від описових полів треку.
- **Зручність у запитах** — можна фільтрувати за префіксом: `"audio_features.danceability": { $gt: 0.7 }`.
- **Гнучкість розвитку схеми** — нові audio-поля додаються в один об’єкт, не «роздуваючи» корінь документа.
- **Зручність для API/клієнта** — фронтенд може передати весь блок `audio_features` як одну структуру.

**Коли вкладення вигідне:**

- поля логічно пов’язані й часто читаються/фільтруються разом;
- документ не перевищує ліміт MongoDB (16 MB);
- не потрібен окремий індекс лише на одне «рідко використовуване» поле з великої групи.

**Коли вкладення створює проблеми:**

- потрібен **індекс лише на одне поле**, а решта вкладених полів ускладнює план запиту;
- часті **оновлення окремих полів** всередині великого вкладеного об’єкта;
- потрібна **нормалізація** (наприклад, окрема колекція `audio_features` з посиланням), якщо одні й ті самі характеристики перевикористовуються;
- **глибоке вкладення** ускладнює aggregation та dot-notation у проєкціях.

---

### 2. Чому виконавці зберігаються як масив, а не як рядок?

**Переваги масиву:**

- кожен виконавець — окремий елемент, без парсингу рядка в кожному запиті;
- коректна робота з **colaborations** (кілька виконавців на одному треку);
- `$unwind: "$artists"` дає по одному рядку на виконавця для групування.

**Які запити стають простішими:**

- підрахунок треків на виконавця: `$unwind` + `$group`;
- пошук треків конкретного виконавця: `{ artists: "The Beatles" }` — MongoDB автоматично шукає в масиві;
- фільтрація за кількома виконавцями: `{ artists: { $all: ["A", "B"] } }`;
- `$elemMatch`, `$size` для складніших умов.

**Недолік рядка:** довелося б використовувати regex (`/Artist/`) або `$split` у aggregation, що повільніше, менш точно й гірше індексується.

---

### 3. Що таке `$out` і чим він відрізняється від `$merge`?

Обидва — стадії aggregation pipeline, які **записують результат** у колекцію (на відміну від `.pretty()`, що лише виводить дані).

|                          | `$out`                                                                         | `$merge`                                                               |
| ------------------------ | ------------------------------------------------------------------------------ | ---------------------------------------------------------------------- |
| **Дія**                  | Повністю **замінює** цільову колекцію результатом pipeline                     | **Об’єднує** результат з існуючою колекцією                            |
| **Існуючі дані**         | Колекція видаляється й створюється заново                                      | Документи оновлюються, вставляються або залишаються без змін           |
| **Коли використовувати** | ETL, побудова нової «збірної» колекції з нуля (аналог `tracks` з `tracks_raw`) | Інкрементальне оновлення, upsert, синхронізація без повного перезапису |

**Приклад `$out`:** зберегти результат aggregation у колекцію `tracks_by_mood`:

```javascript
{
  $out: "tracks_by_mood";
}
```

**Приклад `$merge`:** оновити статистику жанру, якщо документ уже існує:

```javascript
{ $merge: { into: "genre_stats", on: "genre", whenMatched: "replace", whenNotMatched: "insert" } }
```

У нашому ДЗ ми створюємо `tracks` через окремий скрипт трансформації, але той самий результат можна було б отримати pipeline з `$out`.

---

### 4. Для чого використовується `$unwind`?

`$unwind` **розгортає масив** — з одного документа з масивом `artists: ["A", "B"]` створює **два документи**, кожен з одним значенням у полі `artists`.

**Навіщо це потрібно:**

- оператор `$group` працює з **плоскими** документами; без `$unwind` групування за `"$artists"` сприймало б масив як ціле;
- дозволяє рахувати статистику **по кожному елементу масиву** окремо.

**Приклад з нашого проєкту** (TOP 10 виконавців):

```javascript
{ $unwind: "$artists" },
{ $group: { _id: "$artists", avg_popularity: { $avg: "$popularity" } } }
```

Без `$unwind` трек із двома виконавцями не потрапив би в статистику жодного з них окремо.

---

### 5. Чим `$stdDevPop` відрізняється від `$stdDevSamp`?

Обидва обчислюють **стандартне відхилення** tempo (або іншого поля) у `$group`, але за різними формулами:

|                          | `$stdDevPop`                                       | `$stdDevSamp`                                      |
| ------------------------ | -------------------------------------------------- | -------------------------------------------------- |
| **Тип**                  | Генеральне (population)                            | Вибіркове (sample)                                 |
| **Делитель**             | \(n\)                                              | \(n - 1\)                                          |
| **Коли використовувати** | Маємо **повну популяцію** (усі треки жанру в базі) | Маємо **вибірку**, що представляє більшу популяцію |

У запиті про outlier-tempo (`part2_queries.js`) ми використовуємо `$stdDevPop`, бо для кожного жанру беремо **усі** треки з колекції — це повна множина, а не random sample.

Якщо б аналізували лише 1000 випадкових треків із мільйона, коректніше було б `$stdDevSamp`.

---

### 6. TOP 10 виконавців: вплив порогу кількості треків

У запиті ми фільтруємо `{ track_count: { $gte: 5 } }`, щоб середня популярність базувалась на достатній кількості спостережень.

#### Якщо знизити поріг до 1

У топ потрапляють виконавці з **1–4 треками** та дуже високою популярністю окремих хітів:

| Поріг | 1-е місце      | avg_popularity | track_count |
| ----- | -------------- | -------------- | ----------- |
| ≥ 1   | Quevedo        | 99             | 1           |
| ≥ 1   | Bizarrap       | 99             | 1           |
| ≥ 5   | Olivia Rodrigo | 87.4           | 5           |

**Результат:** список відображає **разові хіти**, а не стабільно популярних виконавців. Середнє з 1 треку = популярність цього треку, тому статистика **ненадійна** — один випадковий hit може «виграти» топ.

#### Якщо підвищити поріг до > 50 треків

| Поріг | 1-е місце         | avg_popularity | track_count |
| ----- | ----------------- | -------------- | ----------- |
| > 50  | The Neighbourhood | 75.6           | 60          |
| ≥ 5   | Olivia Rodrigo    | 87.4           | 5           |

**Результат:** залишаються лише **продуктивні** виконавці з великим каталогом (Metallica, BTS, Adele, Nirvana). Середня популярність **нижча**, бо враховуються менш популярні альбомні треки, а не лише сингли. Топ стає **репрезентативнішим для кар’єри виконавця**, але **менш «хітовим»**.

**Висновок:** поріг 5 — компроміс між статистичною надійністю та включенням виконавців із невеликим, але не однотрековим каталогом.

---

### 7. Жанри для танців: вплив порогу 100 треків

У запиті `{ track_count: { $gte: 100 } }` відсікаються жанри з малою кількістю треків, де середні `danceability`, `energy`, `valence` можуть бути **випадковими**.

#### Якщо знизити поріг до 50

**У нашому датасеті результат не зміниться:** усі 114 жанрів мають по **999–1000** треків, тому жоден жанр не потрапляє в діапазон 50–99. Топ залишається:

1. `kids` — avg_danceability 0.779
2. `chicago-house` — 0.766
3. `reggaeton` — 0.759

**Загальний принцип (для інших датасетів):** зниження порогу з 100 до 50 **додасть** жанри з 50–99 треками. Їхні середні значення часто **нестабільні** — один «танцювальний» альбом може підняти avg_danceability жанру. Можуть з’явитися **нові лідери**, яких раніше не було в рейтингу, або зміниться порядок жанрів на межі топу.

**Висновок:** поріг 100 (або 50) — захист від **small sample bias**. Для нашого Kaggle-набору, де кожен жанр представлений ~1000 треків, обидва пороги дають однаковий результат.

---

### 8. Що змінилося в плані виконання?

**Без індексу** MongoDB виконує **повне сканування колекції** (`COLLSCAN`): переглядає всі 113 999 документів, відфільтровує 354 треки жанру `pop` з `danceability ≥ 0.7`, потім **сортує їх у пам’яті** (`SORT`).

**З індексом** план змінюється на **сканування індексу** (`IXSCAN`) з подальшим отриманням документів (`FETCH`). MongoDB проходить лише релевантні ключі індексу, одразу отримує документи у потрібному порядку сортування (`popularity: -1`) і застосовує діапазонний фільтр по `danceability`.

| Метрика               | Без індексу | З індексом |
| --------------------- | ----------- | ---------- |
| Коренева стадія       | `SORT`      | `FETCH`    |
| Внутрішня стадія      | `COLLSCAN`  | `IXSCAN`   |
| `totalDocsExamined`   | 113 999     | 354        |
| `totalKeysExamined`   | 0           | 412        |
| `nReturned`           | 354         | 354        |
| `executionTimeMillis` | ~75         | ~3         |

Кількість повернених документів однакова (354), але без індексу MongoDB «прочитала» всю колекцію, а з індексом — лише документи, що пройшли фільтр. Час виконання скоротився приблизно у **25 разів**.

### 9. Як зрозуміти, що індекс використовується?

У виводі `explain("executionStats")` індекс задіяний, якщо виконуються такі ознаки:

**а) Стадія `IXSCAN`** замість `COLLSCAN` у дереві `executionStages`:

```
// Без індексу
executionStages.stage: "SORT"
executionStages.inputStage.stage: "COLLSCAN"

// З індексом
executionStages.stage: "FETCH"
executionStages.inputStage.stage: "IXSCAN"
```

**б) Поле `indexName`** вказує на конкретний індекс:

```
executionStages.inputStage.indexName: "track_genre_popularity_danceability"
```

**в) `totalKeysExamined > 0`** — MongoDB читала ключі індексу (412), а не лише документи:

```
totalKeysExamined: 412
totalDocsExamined: 354
```

**г) `totalDocsExamined` ≈ `nReturned`** — переглянуто лише потрібні документи, а не всю колекцію:

```
nReturned: 354
totalDocsExamined: 354   // було 113999 без індексу
```

**д) У `keyPattern`** видно поля створеного індексу:

```
keyPattern: {
  track_genre: 1,
  popularity: -1,
  "audio_features.danceability": 1
}
```

### 10. Чи є покривним (covered query) запит `track_genre + popularity`?

**Запит:**

```javascript
db.tracks.find({
  track_genre: "pop",
  popularity: { $gte: 70 },
});
```

**Індекс із завдання 1** (вже існує):

```javascript
{ track_genre: 1, popularity: -1, "audio_features.danceability": 1 }
```

**Відповідь: ні, у поточному вигляді цей запит не є покривним.**

Щоб запит був покривним, одночасно мають виконуватись умови:

1. Усі поля **фільтра** є в індексі.
2. Усі поля **проєкції** (результату) є в індексі.
3. Поле `_id` **не повертається** (або `_id` теж входить до індексу).

#### Чому наш запит не покривний

**1. За замовчуванням повертається весь документ**

У запиті немає `.project()` / другого аргументу `find()`, тому MongoDB повертає **усі поля** документа: `track_name`, `artists`, `album_name`, `audio_features`, `explicit` тощо. Цих полів **немає в індексі**, тому движок змушений після `IXSCAN` виконати стадію **`FETCH`** — прочитати повні документи з колекції.

Результат `explain()` на нашому датасеті:

| Поле                                   | Значення                              |
| -------------------------------------- | ------------------------------------- |
| `executionStages.stage`                | `FETCH`                               |
| `executionStages.inputStage.stage`     | `IXSCAN`                              |
| `executionStages.inputStage.indexName` | `track_genre_popularity_danceability` |
| `totalKeysExamined`                    | 317                                   |
| `totalDocsExamined`                    | **317**                               |
| `nReturned`                            | 317                                   |

`totalDocsExamined: 317` означає, що MongoDB **прочитала 317 повних документів** з диска. Якби запит був покривним, це значення було б **0**.

**2. Поле `_id` повертається автоматично**

Навіть якщо проєектувати лише поля з індексу, MongoDB за замовчуванням додає `_id`. Оскільки `_id` **не входить** до складеного індексу, запит знову перестає бути покривним — потрібен `FETCH` за `_id`.

**3. Індекс придатний, але не повністю «покриває» результат**

Префікс індексу `{ track_genre, popularity }` **добре підходить для фільтрації** цього запиту (equality + range) — індекс **використовується** (`IXSCAN`). Третє поле `audio_features.danceability` у індексі для цього запиту не потрібне, але не заважає. Проте наявність індексу ≠ covered query: індекс прискорює **пошук**, а покривність стосується **повернення даних без FETCH**.
