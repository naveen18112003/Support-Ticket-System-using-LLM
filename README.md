# Support Ticket System

A comprehensive Support Ticket System with AI-powered categorization and priority suggestions.

## Tech Stack
- **Backend**: Django, Django REST Framework
- **Frontend**: React (Vite), Tailwind CSS, Lucide React
- **Database**: PostgreSQL
- **LLM**: GPT-4o via GitHub Models (OpenAI-compatible)
- **Containerization**: Docker, Docker Compose

## Features
1. **AI Classification**: When a user provides a ticket description, the system calls an LLM (GPT-4o) to suggest a category (billing, technical, account, general) and a priority (low, medium, high, critical).
2. **Dynamic Filtering**: Tickets can be filtered by status, category, priority, and searched by title/description.
3. **Advanced Stats**: A dashboard showing ticket distribution and average volume using database-level aggregations.
4. **Responsive UI**: A modern, dark-themed interface built with Tailwind CSS.

### Running with Docker (Recommended)
1. Ensure Docker Desktop is running.
2. In the project root, run:
   ```bash
   docker-compose up --build
   ```
3. Open your browser:
   - Frontend: `http://localhost:5174`
   - API: `http://localhost:8001/api/tickets/`

### Running Manually (If Docker fails)
1. **Backend**:
   ```bash
   cd backend
   pip install -r requirements.txt
   python manage.py makemigrations
   python manage.py migrate
   python manage.py runserver 8001
   ```
2. **Frontend**:
   ```bash
   cd frontend
   npm install
   npm run dev -- --port 5174
   ```

## Testing Guide
### 1. Test AI Classification
1. Go to **New Ticket**.
2. In the description, type something like: *"I can't log in to my account and I keep getting error 500."*
3. Click outside the text box (or press Tab).
4. Watch the **Category** and **Priority** dropdowns automatically update to **"Technical"** and **"High"** (or similar).

### 2. Test Ticket Submission & Listing
1. Add a Title (e.g., "Login Failure").
2. Click **Submit**.
3. Go to the **Tickets** tab.
4. Verify your new ticket appears at the top.
5. Try searching for "Login" or filtering by "Technical".

### 3. Test Stats Dashboard
1. Go to the **Dashboard** tab.
2. Verify that the "Total Tickets" count has increased.

## Design Decisions

### LLM Implementation
I chose **GPT-4o via GitHub Models** for its superior reasoning and classification accuracy. The prompt is designed to return a strict JSON format. If the LLM output is malformed or the API fails, the backend handles the error gracefully by providing safe default values, ensuring the ticket submission process remains uninterrupted.

### Database Aggregation
The `/api/tickets/stats/` endpoint uses Django's `aggregate` and `annotate` functions to perform counts and calculations directly at the database level. This ensures high performance even as the volume of tickets grows, avoiding the overhead of fetching all records into Python memory.

### Frontend state management
I used React's `useState` and `useEffect` for simple yet effective state management. The app updates statistics automatically whenever a new ticket is submitted or a status is changed, providing a seamless user experience.

### Aesthetics
The UI uses a dark slate theme (`slate-950`) with blue accents to give it a premium, enterprise-grade feel. Cards and subtle gradients are used to organize information clearly.
