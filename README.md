# Мой сайт

Статический сайт: чистый HTML + CSS, без сборки. Хостинг — GitHub Pages.
Любое сохранение файлов автоматически коммитится и публикуется в GitHub.

## Как это работает

```
редактор → сохранение файла → автокоммит (4 сек) → push в GitHub
        → GitHub Actions → GitHub Pages → сайт обновился
```

## Структура

```
index.html                     главная страница
styles.css                     стили
.github/workflows/pages.yml    публикация на GitHub Pages
scripts/autocommit.mjs         watcher, который коммитит и пушит
```

## Локальная работа

```bash
# запустить автокоммит вручную
node scripts/autocommit.mjs

# или как фоновый сервис systemd
systemctl --user start mysite-autocommit
systemctl --user status mysite-autocommit
journalctl --user -u mysite-autocommit -f

# остановить автокоммит
systemctl --user stop mysite-autocommit
```

Если автокоммит не нужен — просто работайте с git как обычно.

## Публикация

Пуш в `main` → workflow `Deploy to GitHub Pages` собирает и выкладывает сайт.
Адрес: https://mvnikiforov.github.io/mysite/
