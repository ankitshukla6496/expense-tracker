# Expense Tracker

A full-stack expense tracking web app for logging, categorising, and summarising personal spending.

## Tech Stack

| Layer      | Technology                        |
|------------|-----------------------------------|
| Backend    | Python, Flask (REST API)          |
| Frontend   | HTML, CSS, JavaScript (Fetch API) |
| Database   | SQLite (SQL — incl. aggregations) |
| DevOps     | Docker, Docker Compose, Jenkins   |

## Features

- Add expenses with title, amount, category, date, and an optional note
- Live summary: grand total + per-category breakdown (SQL `SUM` / `GROUP BY`)
- Filter expenses by category
- Delete individual expenses
- REST API with JSON responses
- Containerised with Docker

## Project Structure

```
expense-tracker/
├── app.py               # Flask app & REST API
├── requirements.txt
├── Dockerfile
├── docker-compose.yml
├── Jenkinsfile          # CI/CD pipeline
├── templates/
│   └── index.html
└── static/
    ├── style.css
    └── app.js
```

## REST API

| Method | Endpoint                  | Description                      |
|--------|---------------------------|----------------------------------|
| GET    | `/api/expenses`           | List expenses (filter by `?category=`) |
| POST   | `/api/expenses`           | Add an expense                   |
| DELETE | `/api/expenses/<id>`      | Delete an expense                |
| GET    | `/api/summary`            | Grand total + totals by category |
| GET    | `/api/categories`         | List available categories        |

## Running Locally

```bash
pip install -r requirements.txt
python app.py
# → http://localhost:5000
```

## Running with Docker

```bash
docker compose up --build
# → http://localhost:5000
```

## CI/CD (Jenkins)

The `Jenkinsfile` pipeline:

1. **Checkout** — pulls latest source
2. **Install Dependencies** — installs Python packages
3. **Lint** — validates Python syntax
4. **Build Docker Image** — builds & tags the container image
5. **Deploy** *(main branch only)* — runs `docker compose up -d`
