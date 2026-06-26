# AI-Based Study Plan Generator Backend

This is a production-grade Node.js Express application utilizing LangChain JS and the DeepSeek API to generate personalized study plans. It also generates clean, styled downloadable PDF summaries of the plans using PDFKit.

---

## Architecture & Design

The project strictly follows clean-architecture guidelines with isolated separation of concerns:
- **`src/ai/`**: Completely isolated AI workflow layer. Contains API clients, prompt engineering directives, and output parsers. The rest of the application never touches LangChain or DeepSeek directly.
- **`src/services/`**: Express business logic coordinating between controllers, PDF compilation, and AI execution.
- **`src/middleware/`**: Strict input validation using Zod and standard centralized error capturing.
- **`src/config/`**: Safe env configuration mapping validating variables on start.

---

## Installation & Setup

### Prerequisites
- Node.js (v18+ recommended)
- A valid DeepSeek API Key

### Steps
1. Navigate to the project root:
   ```bash
   cd backend
   ```
2. Install the necessary node modules:
   ```bash
   npm install
   ```
3. Set up the environment variables:
   - Copy `.env.example` to a new file named `.env`:
     ```bash
     cp .env.example .env
     ```
   - Open `.env` and fill in your actual DeepSeek API Key:
     ```env
     DEEPSEEK_API_KEY=your_actual_deepseek_api_key
     ```

4. Start the server:
   - **Development (with hot reload):**
     ```bash
     npm run dev
     ```
   - **Production:**
     ```bash
     npm start
     ```

---

## API Specifications

### 1. Health Check
Checks the status and integrity of the API.

- **URL:** `/health`
- **Method:** `GET`
- **Response Headers:** `Content-Type: application/json`
- **Success Response (200 OK):**
  ```json
  {
    "status": "UP",
    "timestamp": "2026-06-26T20:52:43.000Z"
  }
  ```

---

### 2. Generate Study Plan (JSON)
Submits student credentials to DeepSeek and returns the complete formatted plan schema.

- **URL:** `/api/study-plans/generate`
- **Method:** `POST`
- **Headers:** `Content-Type: application/json`
- **Request Body Parameters:**
  - `topicName` (String, required): The target subject or concept (min 3 chars).
  - `studyDuration` (String, required): Time allocated for study (e.g. "4 weeks").
  - `currentLevel` (String, required): Initial skill level (e.g. "Beginner").
  - `targetLevel` (String, required): Intended skill level (e.g. "Advanced").

- **Example JSON Request Payload:**
  ```json
  {
    "topicName": "Rust Programming Language",
    "studyDuration": "2 weeks",
    "currentLevel": "Beginner",
    "targetLevel": "Intermediate"
  }
  ```

- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "topic": "Rust Programming Language",
      "duration": "2 weeks",
      "currentLevel": "Beginner",
      "targetLevel": "Intermediate",
      "overview": "This study plan details a structured path to bridge basic coding knowledge to safe, asynchronous Rust systems development.",
      "weeks": [
        {
          "weekNumber": 1,
          "focus": "Syntax basics, ownership rules and structs",
          "days": [
            {
              "dayNumber": 1,
              "title": "Introduction to Cargo & Basic Types",
              "tasks": [
                "Install rustup and setup development workspace in VS Code.",
                "Create a new cargo binary package and compile variables, integers, and loops."
              ],
              "estimatedHours": 2
            }
          ]
        }
      ],
      "resources": [
        {
          "category": "Documentation",
          "name": "The Rust Programming Language Book",
          "url": "https://doc.rust-lang.org/book/"
        }
      ],
      "tips": [
        "Fight the borrow checker early; understand that it is helping you prevent memory leaks.",
        "Practice building small CLI utilities to internalize ownership mechanics."
      ]
    }
  }
  ```

- **Error Response (400 Bad Request):**
  ```json
  {
    "success": false,
    "error": "Validation failed",
    "details": [
      {
        "field": "topicName",
        "message": "topicName must be at least 3 characters long"
      }
    ]
  }
  ```

---

### 3. Generate & Download Study Plan PDF
Generates a study plan and streams the output directly as an A4 formatted PDF file.

- **URL:** `/api/study-plans/download-pdf`
- **Method:** `POST`
- **Headers:** `Content-Type: application/json`
- **Request Body Parameters:** Same as `/generate` endpoint.
- **Example cURL request:**
  ```bash
  curl -X POST http://localhost:5000/api/study-plans/download-pdf \
    -H "Content-Type: application/json" \
    -d '{"topicName":"Rust Language","studyDuration":"2 weeks","currentLevel":"Beginner","targetLevel":"Intermediate"}' \
    --output rust-study-plan.pdf
  ```
- **Success Response (200 OK):**
  - Streams binary file.
  - Headers:
    - `Content-Type: application/pdf`
    - `Content-Disposition: attachment; filename="rust-language-study-plan.pdf"`
