# AgriShield

**AgriShield** is a web application designed to help farmers in Tamil Nadu make informed **sell-or-wait** decisions for their produce.

## Project Structure

- `index.html`, `style.css`, `script.js` – Core frontend interface and logic
- `auth.js` – User authentication
- `assistant.js` – Farmer assistant module
- `discovery.js` – Market/produce discovery features
- `firebase-config.js` & `firestore.rules` – Firebase configuration and Firestore security rules
- `sw.js` – Service worker for Progressive Web App (PWA) support
- `icon-192.png`, `icon-512.png`, `dd.jpg` – App icons and logo assets
- `backend/` – Python backend (`app.py`, `requirements.txt`, `.env.example`)

## Setup Instructions

### Backend
1. Navigate to the `backend` folder:
   ```bash
   cd backend
  ```
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Copy `.env.example` to `.env` and fill in your environment variables (never commit `.env` to GitHub).
4. Run the backend server:
   ```bash
   python app.py
   ```

### Frontend
Open `index.html` in a browser or serve the root directory using a local web server (such as VS Code Live Server).
