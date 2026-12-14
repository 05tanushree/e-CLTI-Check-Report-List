# e-CLTI — Check Report List

A full-stack web application designed to digitize checklist management, master data management, equipment monitoring, and reporting workflows.

## Features

- User login and management
- Equipment master management
- Checkpoint master management
- Digital checklist management
- Checkpoint reporting
- Exception assignment and reporting
- Dashboard interface
- REST API integration
- Database-driven operations

## Tech Stack

### Backend
- Python
- FastAPI
- SQLAlchemy
- PyMySQL
- Uvicorn
- Python-dotenv

### Frontend
- HTML5
- CSS3
- JavaScript
- Bootstrap

### Database
- MySQL / MariaDB

### Development Tools
- Git
- GitHub
- Visual Studio Code

## Project Structure

    e-CLTI-Check-Report-List/
    ├── backend/
    │   ├── app/
    │   │   ├── config.py
    │   │   ├── database.py
    │   │   ├── main.py
    │   │   ├── models.py
    │   │   ├── schemas.py
    │   │   └── crud.py
    │   ├── .env.example
    │   └── requirements.txt
    ├── frontend/
    ├── .gitignore
    └── README.md

## Installation and Setup

### 1. Clone the repository

    git clone https://github.com/05tanushree/e-CLTI-Check-Report-List.git
    cd e-CLTI-Check-Report-List

### 2. Create a virtual environment

    python -m venv .venv
    .venv\Scripts\activate

### 3. Install dependencies

    pip install -r backend/requirements.txt

### 4. Configure the database

Create a MySQL or MariaDB database named eclti_db.

Copy backend/.env.example to backend/.env
and configure your local database credentials.

Initialize the required database tables before
running database-dependent features.

### 5. Run the backend

    cd backend
    python -m uvicorn app.main:app --reload

### 6. Access the application

- Backend: http://127.0.0.1:8000
- Swagger UI: http://127.0.0.1:8000/docs

Serve the frontend using a local web server.

## Security

Database credentials are managed using environment
variables. Sensitive configuration files, database
backups, logs, and uploaded files are excluded from
version control.

## Author

Tanushree Nair

- GitHub: https://github.com/05tanushree
- LinkedIn: https://www.linkedin.com/in/tanushree-nair05

## Project Purpose

Demonstrates practical backend development,
REST API design, database integration, and
full-stack application development.