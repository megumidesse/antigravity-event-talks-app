# BigQuery Release Notes Dashboard & Tweeter

A sleek, modern web application that fetches BigQuery release notes from the Google Cloud XML feed, categorizes them, and provides a beautiful dashboard to view, search, and Tweet about them.

![Preview](https://img.shields.io/badge/Flask-3.0+-blue?style=for-the-badge&logo=flask)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-yellow?style=for-the-badge&logo=javascript)
![CSS](https://img.shields.io/badge/CSS-Vanilla-orange?style=for-the-badge&logo=css3)

## Features

- **Automated Feed Parsing**: Automatically fetches the official XML feed and splits date-grouped release notes into individual cards based on update categories (`Feature`, `Changed`, `Deprecated`, `Fixed`, `Issue`, etc.).
- **Modern UI/UX**: Built with a sleek dark theme featuring glassmorphism elements, responsive layouts, and smooth animations.
- **Real-time Filters & Search**: High-performance client-side search and category filtering chips.
- **X (Twitter) Integration**:
  - **Single Tweet**: Draft a tweet containing a specific update summary and official link with one click.
  - **Multi-select Tweet**: Select multiple updates using checkboxes, compile them into a bulleted list, and tweet them collectively.
  - **Character Limit Guard**: Automatically truncates text to safely fit within X's 280-character limit.
- **Spinner Refresher**: Refresh details instantly with a spin-animated button.

## Directory Structure

```
bq-releases-notes/
├── app.py                # Flask server, XML parsing, JSON API
├── requirements.txt      # Python dependencies
├── .gitignore            # Git exclusion rules
├── templates/
│   └── index.html        # UI Structure
└── static/
    ├── css/
    │   └── style.css     # Dark-theme CSS
    └── js/
        └── app.js        # DOM rendering, filtering, X sharing logic
```

## Getting Started

### Prerequisites
- Python 3.8+
- pip

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/megumidesse/antigravity-event-talks-app.git
   cd antigravity-event-talks-app
   ```

2. Create a virtual environment and activate it:
   ```bash
   python3 -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

### Running the Application

1. Start the Flask application:
   ```bash
   python3 app.py
   ```

2. Open your browser and navigate to:
   ```
   http://localhost:5001/
   ```

## License

This project is open-source and available under the MIT License.
