RoofPlan — MVP 0.1 Final Report

1. Summary
MVP 0.1 RoofPlan завершено як перша стабільна технічна версія сервісу.

Головна ціль MVP 0.1 була довести базовий flow:

Login → Create Project → Select Material → Draw Roof Planes → Set Slope → Calculate Area → Save → Reload

Цей flow відповідає визначеній меті MVP: користувач може створити проєкт, вибрати або створити основний покрівельний матеріал, намалювати одну або кілька площин, задати кут нахилу, отримати реальну площу, зберегти проєкт, відкрити його після reload і отримати базовий розрахунок матеріалу по площі.

2. Technical Status

Фінальні технічні перевірки пройшли успішно:

[✓] npm run lint без warning/error
[✓] npm run test проходить успішно
[✓] 2 test files passed
[✓] 28 tests passed
[✓] npx tsc --noEmit без помилок

Це підтверджено у results.txt: ESLint завершився без помилок, Vitest показав 2 passed / 28 passed, TypeScript check завершився без помилок.

3. Implemented Scope
3.1. Authentication

Реалізовано:

[✓] Register
[✓] Login
[✓] Logout
[✓] protected routes
[✓] redirect незалогіненого користувача на /login
[✓] redirect залогіненого користувача з /login та /register на /dashboard
[✓] ownerId використовується для прив’язки даних до користувача

MVP включає реєстрацію, логін, logout і прив’язку проєктів до користувача через ownerId.

3.2. Materials

Реалізовано:

[✓] MaterialTemplate seed для Metal tile
[✓] UserMaterial
[✓] /dashboard/materials
[✓] /dashboard/materials/new
[✓] створення матеріалу
[✓] матеріал належить тільки користувачу
[✓] назва унікальна в межах користувача
[✓] case-insensitive duplicate validation
[✓] trim / normalizedName validation
[✓] material можна створити без ціни
[✓] priceValue optional
[✓] Price optional input без стрілочок
[✓] ціна 200 зберігається і показується як 200

Після фінального виправлення priceValue парситься через Decimal, а не через JavaScript number, тому проблема 200 → 199.99 усунена. У формі Price optional використовується type="text" і inputMode="decimal", тобто поле більше не має стрілочок.

3.3. Projects

Реалізовано:

[✓] /dashboard/projects
[✓] /dashboard/projects/new
[✓] створення проєкту
[✓] Project name required
[✓] Main roof material required
[✓] Description optional
[✓] Address optional
[✓] Price unit label optional
[✓] сторінка деталей проєкту
[✓] Open editor
[✓] Delete project
[✓] Delete project confirmation dialog
[✓] Cancel не видаляє проєкт
[✓] OK видаляє проєкт
[✓] owner access check

MVP вимагає, щоб користувач міг створити, відкрити й видалити проєкт, а проєкт мав ownerId.

3.4. ProjectMaterialSnapshot

Реалізовано:

[✓] ProjectMaterialSnapshot створюється під час створення Project
[✓] Project має sourceUserMaterialId
[✓] Project має mainMaterialSnapshotId
[✓] snapshot містить nameSnapshot
[✓] snapshot містить parametersSnapshot
[✓] snapshot містить unitSnapshot
[✓] snapshot містить priceValueSnapshot або null
[✓] сторінка деталей проєкту показує snapshot
[✓] зміна UserMaterial не змінює старий ProjectMaterialSnapshot

Це обов’язкова частина MVP: проєкт використовує snapshot матеріалу, а не live UserMaterial; зміна матеріалу в бібліотеці не повинна змінювати старі проєкти, площини, розрахунок або estimate.

3.5. Core Geometry Engine

Реалізовано чистий core для геометрії:

[✓] calculateDistance
[✓] calculatePolygonArea
[✓] calculateProjectedArea
[✓] hasSelfIntersection
[✓] validateSlopeAngle
[✓] calculateRealArea
[✓] generatePlaneEdges
[✓] generateEdgeLabels

Покрито unit tests:

[✓] rectangle area
[✓] triangle area
[✓] polygon 4+ points
[✓] edge length
[✓] self-intersection detection
[✓] slope angle 0°
[✓] slope angle 30°
[✓] slope angle 85°
[✓] slope angle 90° blocked

MVP calculation scope включає edge length, polygon area, self-intersection check, projected area, angle validation, real area і total real area.

3.6. SVG Editor

Реалізовано:

[✓] SVG editor page
[✓] scale grid
[✓] 1 клітинка = 1 метр
[✓] zoom in/out/reset
[✓] zoom не змінює scale
[✓] Add plane
[✓] DrawingPlane mode
[✓] click-to-add-point
[✓] точки
[✓] preview lines
[✓] dashed line до курсора
[✓] current line length біля курсора
[✓] correct cursor position при zoom 50%, 100%, 200%

MVP використовує SVG / React SVG як основний editor layer; Canvas не використовується як основний interaction layer у MVP 0.1.

3.7. Plane Drawing, Closing and Validation

Реалізовано:

[✓] площина створюється кліками
[✓] площина не закривається до 3 точок
[✓] площина завершується кліком по першій точці після 4-го або наступного кліку
[✓] самоперетинний полігон блокується
[✓] показується error message
[✓] після закриття створюється polygon
[✓] створюються edges
[✓] створюються labels a, b, c...
[✓] projectedAreaM2 розраховується
[✓] площина автоматично зберігається після закриття

Важливе правило MVP: площина не завершується на третьому кліку, а тільки після четвертого або наступного кліку по першій точці.

3.8. Plane Persistence / Multiple Planes

Реалізовано:

[✓] RoofPlane
[✓] PlanePoint
[✓] PlaneEdge
[✓] save plane
[✓] load planes
[✓] stableId
[✓] index
[✓] automatic numbering
[✓] multiple planes
[✓] active plane selector
[✓] delete plane
[✓] delete plane confirmation
[✓] після delete індекси перенумеровуються
[✓] stableId інших площин не змінюється
[✓] після reload площини відображаються

Фінальне UX-виправлення також зроблено:

[✓] після автозбереження нова площина одразу вибрана в Saved planes select
[✓] drawing points після автозбереження зникають
[✓] saved polygon залишається видимим

У ProjectEditor після onSavePlane встановлюється selectedSavedPlaneId(savedPlane.planeId), очищаються points і closedPlane, а редактор повертається в Idle.

3.9. Slope and Real Area

Реалізовано:

[✓] slope input
[✓] slope input без стрілочок
[✓] 0° дозволено
[✓] 30° дозволено
[✓] 85° дозволено
[✓] 90° блокується
[✓] -1° блокується
[✓] realAreaM2 перераховується
[✓] totalRealAreaM2 оновлюється
[✓] після reload slopeAngle показується правильно
[✓] після reload не потрібно повторно вибирати Plane 1

MVP вимагає slope angle у діапазоні 0°–85°, заборону 90°, projectedAreaM2, realAreaM2, і щоб UI використовував realAreaM2 як основну площу для estimate та майбутнього PDF.

3.10. Basic Estimate

Реалізовано:

[✓] Estimate
[✓] EstimateItem
[✓] basic estimate generator
[✓] estimate page
[✓] Calculate estimate
[✓] Calculate estimate disabled якщо немає площин
[✓] Calculate estimate active якщо є площини
[✓] Item = ProjectMaterialSnapshot name
[✓] Unit = unitSnapshot
[✓] Quantity = totalRealAreaM2
[✓] Price optional
[✓] Total optional
[✓] empty price не ламає calculation
[✓] repeated Calculate замінює старий estimate новим
[✓] estimate зберігається після reload

MVP estimate має один рядок для основного матеріалу, quantity based on total real area, optional price і optional total.

3.11. Save / Reload Stabilization

Перевірено:

[✓] project відкривається після reload
[✓] material snapshot збережений після reload
[✓] editor відкривається після reload
[✓] saved planes збережені після reload
[✓] points збережені структурно в базі
[✓] edges збережені після reload
[✓] edge labels збережені після reload
[✓] slopeAngle збережений після reload
[✓] projectedAreaM2 збережена після reload
[✓] realAreaM2 збережена після reload
[✓] total projected area правильна після reload
[✓] total real area правильна після reload
[✓] estimate збережений після reload
[✓] estimate можна перерахувати після зміни slope або delete plane
[✓] delete plane після reload працює
[✓] після delete індекси площин коректні

Уточнення: editing points не показуються після reload як активні точки редагування. Це правильна поведінка для поточного MVP UI, бо режим редагування площини ще не реалізований. Дані точок зберігаються структуровано для polygon / edges / reload, а видимий editing state повернеться у майбутньому режимі Edit plane.

Save / Reload є обов’язковою частиною MVP: мають зберігатися project, snapshot, planes, points, edges, slopeAngle, projected/real area і estimate або можливість його перерахувати після відкриття.

4. UI Refactor / Presentation Structure

Під час MVP було виконано refactor ProjectEditor.

Винесено окремі presentation components:

AreaSummaryPanel
DrawingPoints
DrawingPreview
EdgeLabels
EditorCanvas
EditorMessagesOverlay
EditorStatusPanel
EditorToolbar
PlanePolygon
ScaleGrid

ProjectEditor.tsx тепер переважно відповідає за:

- editor state;
- derived state;
- handlers;
- зв’язування toolbar / sidebar / canvas.

Це відповідає цілі архітектури MVP: Modular Monolith, Hexagonal-friendly, Core / Application / Infrastructure / Presentation.

5. Final QA Result

Фінальний QA результат:

[✓] Auth QA — passed
[✓] Materials QA — passed після fix price precision
[✓] Projects QA — passed
[✓] ProjectMaterialSnapshot QA — passed
[✓] Editor / Drawing QA — passed після fix active plane after auto-save
[✓] Multiple planes / Delete plane QA — passed
[✓] Slope / Area QA — passed
[✓] Zoom QA — passed
[✓] Estimate QA — passed
[✓] Save / Reload QA — passed
[✓] lint/test/tsc — passed
6. Known Postponed Items

Це не bugs MVP 0.1, а свідомо відкладені функції:

[postponed] Material Grid
[postponed] Material Layout visual preview
[postponed] Sheet Change Floating Panel
[postponed] sheet length labels
[postponed] manual sheet editing
[postponed] Edit plane geometry
[postponed] moving points
[postponed] cutouts
[postponed] accessory sets
[postponed] accessory assignment to edges
[postponed] PDF export
[postponed] JSON import/export
[postponed] Free/Pro restrictions
[postponed] image underlay
[postponed] watermark / branding
[postponed] mirror copy
[postponed] allowed lengths / forbidden ranges
[postponed] advanced material calculation
[postponed] real sheet layout calculation
[postponed] calculation freshness / outdated status UI

MVP Scope прямо визначає, що Material Grid, Material Layout, Sheet Change Floating Panel, sheet length labels, manual sheet editing, cutouts, accessory sets, PDF, JSON, Free/Pro, image underlay, watermark, mirror copy, allowed lengths і forbidden ranges не входять у MVP 0.1.
