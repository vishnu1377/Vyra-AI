# ✨ Vyra AI

### Your Personal Local AI Assistant

Vyra AI is a locally hosted AI chatbot inspired by ChatGPT. It uses **Ollama** to run a Large Language Model (LLM) on your own computer, allowing you to interact with AI without relying on a cloud-based AI API.

The project combines a modern web interface with a Python backend to deliver an interactive AI chat experience.

---

## 🚀 Features

- Modern, ChatGPT-inspired user interface.
- Locally running AI model using Ollama.
- Conversation history and chat management.
- Create and switch between multiple chats.
- Light and dark themes.
- Responsive web interface.
- Local AI inference without requiring an OpenAI API key.
- Optional remote access through Tailscale Funnel.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML | Webpage structure |
| CSS | UI design and styling |
| JavaScript | Frontend interactions |
| Python | Backend development |
| FastAPI | Backend API |
| Ollama | Running local AI models |
| Qwen 3.5 4B | Language model |

## 🧠 AI Model

Vyra AI currently uses:

**Qwen 3.5 4B** through Ollama.

The model runs locally on your computer and generates responses using your system's available hardware.

## 📂 Project Structure

```text
Vyra-AI/
│
├── backend/
│   └── app/
│       └── main.py
│
├── frontend/
│   ├── index.html
│   ├── styles.css
│   └── app.js
│
├── .env
├── .gitignore
├── requirements.txt
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/vyra-ai.git
```

### 2. Open the project

```bash
cd vyra-ai
```

### 3. Install Python dependencies

```bash
pip install -r requirements.txt
```

### 4. Install Ollama

Download Ollama:

https://ollama.com/download

### 5. Download the AI model

```bash
ollama pull qwen3.5:4b
```

### 6. Start the backend

```bash
uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
```

### 7. Open Vyra AI

Visit:

http://127.0.0.1:8000

Make sure Ollama is running before chatting with Vyra AI.

## 🔒 Privacy and Local Execution

Vyra AI uses a locally running language model through Ollama. Prompts are sent to your local Ollama server rather than an OpenAI cloud API.

Remote access, if enabled, requires your computer and the relevant services to remain running.

## 🎯 Project Goals

The goal of Vyra AI is to explore and build practical AI applications while learning about:

- Large Language Models (LLMs)
- Local AI inference
- Frontend and backend integration
- REST API development
- AI-powered web applications

## 🔮 Future Improvements

- Internet search integration.
- Document-based question answering using RAG.
- File upload and analysis.
- Voice input and output.
- AI-powered tools and agents.
- Improved chat memory and customization.

## 👨‍💻 Developer

**Vyra AI** — Built as a personal AI development project to explore local LLMs and full-stack AI application development.

---

⭐ If you find this project interesting, consider giving the repository a star!
