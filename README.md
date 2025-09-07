# Diff Checker Frontend

A modern, responsive React application for comparing code changes with detailed analysis.

## Features

- **Monaco Editor Integration**: Professional code editing experience with syntax highlighting
- **Multi-language Support**: JavaScript, Python, TypeScript, Java, C++, C#, Go, Rust, PHP, Ruby
- **Detailed Diff Analysis**: 
  - Line-by-line change statistics
  - Similarity metrics (Sequence Match, Token Jaccard, Token Cosine)
  - Novelty scoring
  - Unified diff display
  - Python-specific analysis for Python code
- **Modern UI**: Clean, responsive design with a tri-color palette
- **Real-time Comparison**: Instant diff analysis with loading states

## Color Palette

- **Primary**: #2D9CDB (Buttons, highlights, active tabs)
- **Secondary**: #27AE60 (Success states, added lines)
- **Tertiary**: #F2994A (Warnings, removed lines, emphasis)
- **Background**: #F9FAFB with white cards (#FFFFFF)

## Tech Stack

- React 19
- Vite
- Monaco Editor
- Axios for API calls
- CSS Grid & Flexbox for responsive layout

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Make sure the backend API is running on `http://localhost:8000`

## API Integration

The frontend connects to a FastAPI backend with the following endpoint:
- `POST /api/compare` - Compare two code snippets

## Build

```bash
npm run build
```

## Preview Production Build

```bash
npm run preview
