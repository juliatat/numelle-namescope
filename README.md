# Numelle Namescope

Калькулятор ФИО по **22 Старшим Арканам** (логика методики Елены Арсеневой «Спираль Судьбы»). Расчёт полностью в браузере, без отправки данных на сервер.

## Локальный запуск

```bash
npm install
npm start
```

Откройте [http://localhost:4200](http://localhost:4200).

## Сборка для GitHub Pages

```bash
npm run build:pages
```

Артефакты: `dist/numelle-namescope/browser` (базовый путь `/numelle-namescope/`).

## Тесты

```bash
npm test
```

## Деплой

При пуше в `main` workflow `.github/workflows/deploy-pages.yml` публикует сайт на GitHub Pages.