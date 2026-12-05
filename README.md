# Birthday Hub 🎂

**Smart Birthday Management & Reminder System** — a four-member team project built with HTML, CSS and JavaScript.

## Team members

| Member | Name | USN | Responsibility |
|---|---|---|---|
| 1 | Bhanu Prajwal | 1KS25CS016 | HTML structure and dashboard |
| 2 | Chirag | 1KS25CS023 | CSS design and responsive layout |
| 3 | Darshan | 1KS25CS024 | JavaScript logic, date calculations and reminders |
| 4 | Dhavanesh | 1KS25CS027 | LocalStorage integration, testing, GitHub and documentation |

## Features in the starter version

- Add, edit and delete birthday records
- Upcoming birthday list and days-remaining calculation
- Search by name and filter by birth month
- Dashboard statistics
- Browser notification permission and birthday-day notification check
- LocalStorage persistence
- Responsive premium dark dashboard

## Run locally

No installation or build step is required.

1. Download or clone this repository.
2. Open the `Birthday-Hub` folder in VS Code.
3. Open `index.html` in a browser, or use the VS Code Live Server extension.

## Project structure

```text
Birthday-Hub/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── app.js
└── README.md
```

## Git collaboration suggestion

Each member should work on their assigned files in a separate branch, push the branch, and open a pull request. Review changes before merging into `main`.

Example branch names:

- `feature/dashboard-html`
- `feature/dark-theme`
- `feature/birthday-logic`
- `feature/storage-and-testing`

## Important note about reminders

This starter version stores data in the browser's LocalStorage. Browser notifications are checked when the app is open; this is not a background notification service. A later version can add a backend and scheduled email/push notifications.

## Future enhancements

- Calendar view
- Birthday reminder settings (e.g. 1 day or 7 days before)
- Export/import birthday data
- Backend database and user accounts
- Scheduled email notifications
