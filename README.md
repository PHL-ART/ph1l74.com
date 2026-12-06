# ph1l74.com

Персональный сайт Филата Астахова и точка входа в его проекты. Главная страница работает на русском (`/`) и английском (`/en`). В репозитории есть отдельный предпросмотр редизайна Aurora.

| Раздел | Сайт | Где доступен |
|---|---|---|
| ART | [art.ph1l74.com](https://art.ph1l74.com) | Главная и Aurora |
| DEV | [dev.ph1l74.com](https://dev.ph1l74.com) | Главная и Aurora |
| PHOTO | [photo.ph1l74.com](https://photo.ph1l74.com) | Aurora |
| MUSIC | [filatique.ru](https://filatique.ru) | Главная и Aurora |

## Локальный запуск

Проект использует Node.js 22, Next.js 15 (App Router и standalone-сборка), React 19, TypeScript, Tailwind CSS 4, Three.js, Motion и next-intl.

Зависимости и запуск из корня репозитория

```bash
npm ci
npm run dev -- --hostname localhost
```

| Адрес | Страница |
|---|---|
| [localhost:3000](http://localhost:3000/) | Главная, RU по умолчанию |
| [localhost:3000/en](http://localhost:3000/en) | Английская главная |
| [localhost:3000/en/aurora-preview](http://localhost:3000/en/aurora-preview) | Aurora, переключение EN / RU в шапке |
| [localhost:3000/api/health](http://localhost:3000/api/health) | Проверка состояния приложения |

`npm run build` создаёт production-сборку. `npm run lint` запускает ESLint. Для локальной проверки сайта в Docker используйте `npm run docker:local` и `npm run docker:local:down` для остановки.

### Аналитика и .env

Для локальной разработки с аналитикой скопируйте [`.env.example`](.env.example) в `.env` и заполните нужные ID.

| Переменная | Значение |
|---|---|
| `NEXT_PUBLIC_GA_ID` | Measurement ID Google Analytics 4, например `G-XXXXXXXXXX` |
| `NEXT_PUBLIC_YM_ID` | Номер счётчика Яндекс Метрики |

Обе переменные опциональны и встраиваются в приложение при сборке. Для production-образа из GHCR их задают в **Repository secrets** до запуска GitHub Actions.

## Aurora и Open Graph

Aurora доступна в режиме разработки. Наведение или фокус с клавиатуры меняет цвет и форму общей волны и показывает описание раздела. Клик, тап или Enter сразу открывает соответствующий сайт. Рендерер рисует один WebGL Canvas с процедурным зерном, адаптирует разрешение под нагрузку, целится в 60 FPS и при необходимости переходит на 30 FPS. В скрытой вкладке рендер приостанавливается. Предусмотрены уменьшенное движение и статичный фон при недоступном WebGL.

Для Open Graph и X используются статичные карточки 1200×630 на основе шейдера Aurora. Метатеги выбирают [русскую](public/assets/aurora-og-ru.jpg) или [английскую](public/assets/aurora-og-en.jpg) карточку по локали страницы.

| Путь | Назначение |
|---|---|
| [`src/app/[locale]`](src/app/%5Blocale%5D) | Маршруты, локализованные метатеги и аналитика |
| [`src/page-layer`](src/page-layer) | Главная страница и интерфейс предпросмотра Aurora |
| [`src/widgets/portal-canvas`](src/widgets/portal-canvas) | WebGL-рендерер главной страницы |
| [`src/widgets/aurora-canvas`](src/widgets/aurora-canvas) | Рендерер, GLSL-шейдер и пресеты Aurora |
| [`src/shared/i18n`](src/shared/i18n) | Настройка RU / EN и переводы |
| [`docs/design/REDESIGN.md`](docs/design/REDESIGN.md) | Спецификация редизайна |

## Автодеплой

Мердж PR в `master` запускает [**Build & Deploy**](.github/workflows/deploy.yml). GitHub Actions собирает образ и публикует его в `ghcr.io/ph1l74/ph1l74.com` с тегами `latest` и SHA коммита. Затем workflow передаёт на VPS по SSH временный Compose-файл из того же коммита, скачивает образ по SHA и запускает сервис `ph1l74-com`. Задача завершается после успешного healthcheck. Прогресс виден во вкладке **Actions → Build & Deploy**.

### Настройки GitHub

Добавьте значения в **Settings → Secrets and variables → Actions → Secrets → New repository secret**.

| Repository secret | Когда нужен |
|---|---|
| `VPS_HOST` | Адрес VPS. Поддерживается прежнее имя `SSH_HOST` |
| `VPS_USER` | SSH-пользователь. Поддерживается прежнее имя `SSH_USER` |
| `SSH_PASSWORD` | Пароль SSH-пользователя |
| `SSH_PORT` | Если SSH использует порт, отличный от 22 |
| `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_YM_ID` | Если нужна соответствующая аналитика |

GitHub выдаёт `GITHUB_TOKEN` автоматически. Адрес образа и Compose-файл передаёт workflow. Список **Repository variables** можно оставить пустым.

### Требования к VPS

- Каталог проекта `/home/projects/ph1l74.com`. Compose использует `.env` из этого каталога, если файл есть.
- Docker и Docker Compose с поддержкой `--wait`. SSH-пользователь должен иметь доступ к Docker.
- Traefik и внешняя сеть `ph1l74-network`. Конфигурация Compose задаёт HTTPS через Let's Encrypt и перенаправление с `www` на основной домен.
- Доступ на скачивание образа для закрытого пакета GHCR. В таком случае выполните `docker login ghcr.io` под SSH-пользователем с токеном, у которого есть право `read:packages`.

Для просмотра логов на VPS из каталога проекта используйте `docker compose logs -f ph1l74-com`.

## Лицензия

MIT
