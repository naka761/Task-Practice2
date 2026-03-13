// src/App.tsx
import React, { useEffect, useState } from "react";

const TASKS_API_URL = "http://localhost:8080/tasks";

type Task = {
  id: number;
  title: string;
  body: string;
};

type TaskDraft = {
  title: string;
  body: string;
};

type ApiResponse = {
  message: string;
};

const EMPTY_TASK_DRAFT: TaskDraft = {
  title: "",
  body: "",
};

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return (await response.json()) as T;
}

export default function App() {
  const [newTask, setNewTask] = useState<TaskDraft>(EMPTY_TASK_DRAFT);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [message, setMessage] = useState("");
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const loadTasks = async () => {
    try {
      const taskList = await fetchJson<Task[]>(TASKS_API_URL);
      setTasks(taskList);
    } catch (error) {
      console.error(error);
      setMessage("タスク一覧の取得に失敗しました");
    }
  };

  useEffect(() => {
    void loadTasks();
  }, []);

  const handleNewTaskChange =
    (field: keyof TaskDraft) => (event: React.ChangeEvent<HTMLInputElement>) => {
      setNewTask((prev) => ({
        ...prev,
        [field]: event.target.value,
      }));
    };

  const handleEditingTaskChange =
    (field: "title" | "body") =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setEditingTask((prev) => {
        if (!prev) {
          return prev;
        }

        return {
          ...prev,
          [field]: event.target.value,
        };
      });
    };

  const handleCreateTask = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");

    try {
      const result = await fetchJson<ApiResponse>(TASKS_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newTask),
      });

      setMessage(result.message);
      setNewTask(EMPTY_TASK_DRAFT);
      await loadTasks();
    } catch (error) {
      console.error(error);
      setMessage("タスクの追加に失敗しました");
    }
  };

  const handleStartEditing = (task: Task) => {
    setEditingTask(task);
  };

  const handleCancelEditing = () => {
    setEditingTask(null);
  };

  const handleUpdateTask = async () => {
    if (!editingTask) {
      return;
    }

    try {
      const result = await fetchJson<ApiResponse>(TASKS_API_URL, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(editingTask),
      });

      setMessage(result.message);
      setEditingTask(null);
      await loadTasks();
    } catch (error) {
      console.error(error);
      setMessage("タスクの更新に失敗しました");
    }
  };

  const handleDeleteTask = async (id: number) => {
    try {
      const result = await fetchJson<ApiResponse>(`${TASKS_API_URL}/${id}`, {
        method: "DELETE",
      });

      setMessage(result.message);

      if (editingTask?.id === id) {
        setEditingTask(null);
      }

      await loadTasks();
    } catch (error) {
      console.error(error);
      setMessage("タスクの削除に失敗しました");
    }
  };

  return (
    <div>
      <h1>タスク管理アプリ</h1>

      <form onSubmit={handleCreateTask}>
        <div>
          <input
            type="text"
            value={newTask.title}
            onChange={handleNewTaskChange("title")}
            placeholder="タイトル"
          />
          <input
            type="text"
            value={newTask.body}
            onChange={handleNewTaskChange("body")}
            placeholder="本文"
          />
        </div>

        <div>
          <button type="submit">送信</button>
          <h2>返信: {message}</h2>
        </div>
      </form>

      <div>
        <h3>タスク一覧</h3>

        <ul>
          {tasks.map((task) => {
            const isEditing = editingTask?.id === task.id;

            return (
              <li key={task.id}>
                <div>タスク番号: {task.id}</div>
                <div>タイトル: {task.title}</div>
                <div>内容: {task.body}</div>

                <button type="button" onClick={() => handleStartEditing(task)}>
                  編集する
                </button>

                {isEditing && editingTask && (
                  <div>
                    <input
                      type="text"
                      value={editingTask.title}
                      onChange={handleEditingTaskChange("title")}
                      placeholder="タイトル"
                    />
                    <input
                      type="text"
                      value={editingTask.body}
                      onChange={handleEditingTaskChange("body")}
                      placeholder="本文"
                    />
                    <button type="button" onClick={handleUpdateTask}>
                      確定
                    </button>
                    <button type="button" onClick={handleCancelEditing}>
                      キャンセル
                    </button>
                  </div>
                )}

                <button type="button" onClick={() => handleDeleteTask(task.id)}>
                  削除する
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}