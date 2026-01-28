# Project Documentation Generator (Ollama)

This project generates Markdown documentation for an existing codebase using a local Ollama LLM.

It scans a project, creates a structured dump of files, and feeds that dump to Ollama to auto-generate `.md` documentation.

---

## Prerequisites

- **Ollama** installed and running
- Ollama model (of your choice):
  ```bash
  ollama pull llama3:latest
  ```
- **Node.js** (for file scanning and dump generation)
- **Bash / Shell** environment

---

## Project Structure

```
.
├── execute.sh        # Entry point to run the full workflow
├── node/             # Node.js scripts to read and dump project files
├── prompts/          # Prompt templates for the LLM
├── generated/           # Generated Markdown documentation
└── README.md
```

---

## Workflow

1. **Node.js**
   - Reads the target project
   - Collects and dumps relevant files

2. **Shell Script**
   - `execute.sh` passes the project dump and prompts to Ollama

3. **Ollama LLM**
   - Parses prompts and project dump
   - Generates structured `.md` documentation files

---

## Usage

```bash
./execute.sh
```

Ensure Ollama is running before executing the script.

---

## Output

- Documentation is generated as Markdown (`.md`) files
- Files are written to the `generated/` directory

---