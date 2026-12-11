# TextLATE

TextLATE is a full-stack translation application with a React frontend and a FastAPI backend.

## Project Structure

```text
TextLATE/
|-- backend/
|   |-- main.py
|   `-- requirements.txt
`-- frontend/
    |-- public/
    |-- src/
    |-- package.json
    `-- package-lock.json
```

## Requirements

- Python 3.10 or newer
- Node.js 20 or newer
- npm

## Backend Setup

From the project root:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8080 --reload
```

Backend URLs:

- API: `http://127.0.0.1:8080`
- Interactive docs: `http://127.0.0.1:8080/docs`

## Frontend Setup

Open another terminal from the project root:

```powershell
cd frontend
npm install
npm run dev
```

Frontend URL:

- `http://localhost:5173`

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/health` | Check backend health |
| GET | `/api/languages` | Get supported languages |
| POST | `/api/translate` | Translate text |

Example translation request:

```json
{
  "text": "Hello",
  "source_lang": "en",
  "target_lang": "ta"
}
```
