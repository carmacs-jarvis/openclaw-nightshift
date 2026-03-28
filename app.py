from __future__ import annotations

import json
import time
from pathlib import Path
from typing import Any

from flask import Flask, jsonify, render_template, request

app = Flask(__name__)
TASKS_FILE = Path(__file__).with_name("tasks.json")
VALID_STATUSES = {"todo", "in_progress", "done"}


def read_tasks() -> list[dict[str, Any]]:
    if not TASKS_FILE.exists():
        TASKS_FILE.write_text("[]\n", encoding="utf-8")
        return []
    try:
        data = json.loads(TASKS_FILE.read_text(encoding="utf-8"))
        return data if isinstance(data, list) else []
    except json.JSONDecodeError:
        return []


def write_tasks(tasks: list[dict[str, Any]]) -> None:
    TASKS_FILE.write_text(json.dumps(tasks, indent=2) + "\n", encoding="utf-8")


@app.route("/")
def index() -> str:
    return render_template("index.html")


@app.route("/api/tasks", methods=["GET", "POST"])
def tasks() -> Any:
    if request.method == "GET":
        return jsonify(read_tasks())

    payload = request.get_json(silent=True) or {}
    title = str(payload.get("title", "")).strip()
    description = str(payload.get("description", "")).strip()
    workspace_id = str(payload.get("workspace_id", "")).strip()

    if not title:
        return jsonify({"error": "title is required"}), 400
    if not workspace_id:
        return jsonify({"error": "workspace_id is required"}), 400

    task = {
        "id": str(int(time.time() * 1000)),
        "title": title,
        "description": description,
        "status": "todo",
        "workspace_id": workspace_id,
    }

    tasks = read_tasks()
    tasks.append(task)
    write_tasks(tasks)
    return jsonify(task), 201


@app.route("/api/tasks/<task_id>", methods=["PUT"])
def update_task(task_id: str) -> Any:
    payload = request.get_json(silent=True) or {}
    new_status = payload.get("status")

    if new_status not in VALID_STATUSES:
        return jsonify({"error": "invalid status"}), 400

    tasks = read_tasks()
    for task in tasks:
        if task.get("id") == task_id:
            task["status"] = new_status
            write_tasks(tasks)
            return jsonify(task)

    return jsonify({"error": "task not found"}), 404


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False)
