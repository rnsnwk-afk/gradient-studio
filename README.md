<a id="top"></a>

<p align="center">
  <a href="https://rnsnwk-afk.github.io/gradient-studio/"><picture><source media="(max-width: 576px) and (prefers-color-scheme: light)" srcset="docs/look/compact-light.svg"><source media="(max-width: 576px)" srcset="docs/look/compact.svg"><source media="(prefers-color-scheme: light)" srcset="docs/look/cover-light.svg"><img src="docs/look/cover.svg" alt="Перелив. Градиенты до 4K" width="100%"></picture></a>
</p>

<p align="center">
  <a href="https://rnsnwk-afk.github.io/gradient-studio/"><img src="docs/look/open.svg" alt="Открыть" height="42"></a> &nbsp;
  <a href="#start"><img src="docs/look/start.svg" alt="Запуск" height="42"></a> &nbsp;
  <a href="#more"><img src="docs/look/all.svg" alt="Инструменты" height="42"></a>
</p>

<p align="center">
  <strong>Редактор градиентов: линейные, круговые, конические и сетка из цветных пятен.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&amp;logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/HTML-E34F26?logo=html5&amp;logoColor=white" alt="HTML">
  <img src="https://img.shields.io/badge/CSS-663399?logo=css&amp;logoColor=white" alt="CSS">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-lightgrey" alt="MIT"></a>
</p>

<p align="center">
  <picture><source media="(prefers-color-scheme: light)" srcset="docs/look/flow-light.svg"><img src="docs/look/flow.svg" alt="Выбери цвета · Настрой переход · Сохрани градиент" width="100%"></picture>
</p>

<a id="demo"></a>

<p align="center">
  <a href="https://rnsnwk-afk.github.io/gradient-studio/"><img width="100%" src="docs/screen.webp" alt="Перелив: градиент с точками, которые можно двигать"></a>
</p>

## <a><img src="docs/look/star.svg" width="34" alt="" align="absmiddle"></a>&nbsp; Что умеет

- **Чистые переходы.** Цвета смешиваются в OKLab, между синим и жёлтым не появляется серая грязь.
- **Сетка.** Цветные пятна двигаются пальцем, мышью или стрелками.
- **Одинаковый результат.** CSS, SVG и PNG отличаются не больше чем на 1 из 255.
- **PNG до 4K** с зерном, в том числе для обоев телефона и историй.

Данные остаются в браузере, регистрация не нужна.

## <a><img src="docs/look/plug.svg" width="34" alt="" align="absmiddle"></a>&nbsp; Как устроено

Без сборки и фреймворков, обычные ES-модули.

| Файл | Что делает |
|---|---|
| `app.js` | интерфейс |
| `gradient.js` | расчёт, CSS, SVG и рисование |
| `color.js` | перевод и смешивание цветов |
| `kit.js` | общие мелочи: значки, уведомления, сохранение файлов |

<a id="start"></a>

## <a><img src="docs/look/terminal.svg" width="34" alt="" align="absmiddle"></a>&nbsp; Запуск и тесты

<p align="center">
  <picture><source media="(prefers-color-scheme: light)" srcset="docs/look/terminal-light.svg"><img src="docs/look/terminal.svg" alt="Как склонировать репозиторий" width="100%"></picture>
</p>

```sh
python3 -m http.server 8000   # затем откройте http://localhost:8000
node --test                   # нужен Node.js 20 или новее
```

Лицензия MIT.

<p align="center">
  <img src="docs/look/line.svg" alt="" width="100%">
</p>

<details>

<summary><strong>Статистика проекта</strong></summary>

<p align="center">
  <a href="https://github.com/rnsnwk-afk/gradient-studio/commits/main"><img src="https://img.shields.io/github/last-commit/rnsnwk-afk/gradient-studio?style=flat&amp;color=a959ee" alt="Последний коммит"></a>
  <a href="https://github.com/rnsnwk-afk/gradient-studio/stargazers"><img src="https://img.shields.io/github/stars/rnsnwk-afk/gradient-studio?style=flat&amp;color=a959ee" alt="Звёзды"></a>
  <a href="https://github.com/rnsnwk-afk/gradient-studio/forks"><img src="https://img.shields.io/github/forks/rnsnwk-afk/gradient-studio?style=flat&amp;color=a959ee" alt="Форки"></a>
  <a href="https://github.com/rnsnwk-afk/gradient-studio/issues"><img src="https://img.shields.io/github/issues/rnsnwk-afk/gradient-studio?style=flat&amp;color=a959ee" alt="Открытые задачи"></a>
  <a href="https://github.com/rnsnwk-afk/gradient-studio/"><img src="https://img.shields.io/github/repo-size/rnsnwk-afk/gradient-studio?style=flat&amp;color=a959ee" alt="Размер репозитория"></a>
</p>

<p align="center">
  <a href="https://github.com/rnsnwk-afk/gradient-studio/graphs/contributors"><picture><source media="(prefers-color-scheme: light)" srcset="docs/showcase/chart-light.svg"><img src="docs/showcase/chart.svg" alt="Языки и коммиты проекта" width="100%"></picture></a>
</p>

<p align="center">
  <a href="https://github.com/rnsnwk-afk/gradient-studio/commits/main/"><picture><source media="(prefers-color-scheme: light)" srcset="docs/showcase/events-light.svg"><img src="docs/showcase/events.svg" alt="Коммиты за 30 дней" width="100%"></picture></a>
</p>

<p align="center">
  <a href="https://github.com/rnsnwk-afk/gradient-studio/commits/main/"><picture><source media="(prefers-color-scheme: light)" srcset="docs/showcase/grid-light.svg"><img src="docs/showcase/grid.svg" alt="Календарь коммитов" width="100%"></picture></a>
</p>

<p align="center">
  <sub>Графики на 23.12.2026 · <a href="docs/showcase/">Галерея оформления</a></sub>
</p>

</details>

<a id="more"></a>

<h3 align="center">Инструменты</h3>

<p align="center">
  <a href="https://github.com/rnsnwk-afk/focus-timer"><img src="docs/look/tile-focus-timer.svg" alt="Фокус" width="114"></a>
  <a href="https://github.com/rnsnwk-afk/world-clock"><img src="docs/look/tile-world-clock.svg" alt="Полдень" width="114"></a>
  <a href="https://github.com/rnsnwk-afk/typing-speed"><img src="docs/look/tile-typing-speed.svg" alt="Темп" width="114"></a>
  <a href="https://github.com/rnsnwk-afk/palette-studio"><img src="docs/look/tile-palette-studio.svg" alt="Пигмент" width="114"></a>
  <a href="https://github.com/rnsnwk-afk/markdown-notes"><img src="docs/look/tile-markdown-notes.svg" alt="Поля" width="114"></a>
  <a href="https://github.com/rnsnwk-afk/kanban-board"><img src="docs/look/tile-kanban-board.svg" alt="Поток" width="114"></a>
  <a href="https://github.com/rnsnwk-afk/qr-studio"><img src="docs/look/tile-qr-studio.svg" alt="Квадрат" width="114"></a>
</p>

<p align="center">
  <a href="https://rnsnwk-afk.github.io/rnsnwk-afk/?category=tools#catalog">Веб-инструменты</a> &nbsp;·&nbsp; <a href="https://github.com/rnsnwk-afk/gradient-studio/discussions">Обсуждения</a> &nbsp;·&nbsp; <a href="https://github.com/rnsnwk-afk/gradient-studio/releases/tag/showcase-2026.12">Скачать оформление</a>
</p>

<p align="center">
  <a href="https://github.com/rnsnwk-afk">Все проекты</a> · <a href="https://github.com/rnsnwk-afk/gradient-studio/issues">Сообщить об ошибке</a> · <a href="LICENSE">MIT</a>
</p>

<p align="center">
  <a href="#top"><picture><source media="(prefers-color-scheme: light)" srcset="docs/look/footer-light.svg"><img src="docs/look/footer.svg" alt="Наверх" width="100%"></picture></a>
</p>
