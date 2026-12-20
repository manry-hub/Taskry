import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createEmptyTaskryDocument } from "@/lib/validations/taskry";
import type { TaskryDocument } from "@/types/taskry";

const { mockRead, mockWrite, MockConflictError } = vi.hoisted(() => {
  class HoistedConflictError extends Error {
    constructor() {
      super("Version conflict");
      this.name = "DatabaseConflictError";
    }
  }
  return {
    mockRead: vi.fn(),
    mockWrite: vi.fn(),
    MockConflictError: HoistedConflictError,
  };
});

vi.mock("@/lib/db/postgres", () => ({
  DatabaseConfigError: class DatabaseConfigError extends Error {
    constructor() {
      super("Missing DATABASE_URL");
      this.name = "DatabaseConfigError";
    }
  },
  DatabaseConflictError: MockConflictError,
  DatabaseStorageError: class DatabaseStorageError extends Error {
    constructor() {
      super("Storage failed");
      this.name = "DatabaseStorageError";
    }
  },
  readTaskryDocument: (...args: unknown[]) => mockRead(...args),
  writeTaskryDocument: (...args: unknown[]) => mockWrite(...args),
}));

import { GET as getTasks, POST as postTask } from "@/app/api/v1/tasks/route";
import {
  DELETE as deleteTask,
  GET as getTaskById,
  PATCH as patchTask,
} from "@/app/api/v1/tasks/[id]/route";
import { GET as getNotes, POST as postNote } from "@/app/api/v1/notes/route";
import {
  DELETE as deleteNote,
  GET as getNoteById,
  PATCH as patchNote,
} from "@/app/api/v1/notes/[id]/route";

function seedDoc(): TaskryDocument {
  const doc = createEmptyTaskryDocument("2026-12-20T00:00:00.000Z");
  doc.tasks.push(
    {
      id: "task-1",
      title: "Morning review",
      description: "",
      date: "2026-12-20",
      startTime: "09:00",
      endTime: null,
      priority: "high",
      color: "#3b82f6",
      completed: false,
      listId: "list-work",
      subtasks: [],
      recurringRule: null,
      recurringGroupId: null,
      link: null,
      position: 0,
      createdAt: "2026-12-20T00:00:00.000Z",
      updatedAt: "2026-12-20T00:00:00.000Z",
    },
    {
      id: "task-2",
      title: "Archive old notes",
      description: "",
      date: "2026-12-21",
      startTime: null,
      endTime: null,
      priority: "low",
      color: "#3b82f6",
      completed: true,
      listId: null,
      subtasks: [],
      recurringRule: null,
      recurringGroupId: null,
      link: null,
      position: 0,
      createdAt: "2026-12-20T00:00:00.000Z",
      updatedAt: "2026-12-20T00:00:00.000Z",
    },
  );
  doc.notes.push({
    id: "note-1",
    title: "Meeting notes",
    content: "Agenda items",
    pinned: true,
    color: null,
    createdAt: "2026-12-20T00:00:00.000Z",
    updatedAt: "2026-12-20T00:00:00.000Z",
  });
  return doc;
}

describe("v1 REST API routes", () => {
  const originalApiKey = process.env.TASKRY_API_KEY;

  beforeEach(() => {
    vi.clearAllMocks();
    delete process.env.TASKRY_API_KEY;
    const doc = seedDoc();
    mockRead.mockResolvedValue({ document: doc, sha: "1" });
    mockWrite.mockImplementation(async (nextDoc: TaskryDocument) => ({
      document: nextDoc,
      sha: "2",
    }));
  });

  afterEach(() => {
    if (originalApiKey === undefined) {
      delete process.env.TASKRY_API_KEY;
    } else {
      process.env.TASKRY_API_KEY = originalApiKey;
    }
  });

  it("filters tasks by date, completed, listId, and limit on GET /api/v1/tasks", async () => {
    const res = await getTasks(
      new Request(
        "http://localhost/api/v1/tasks?date=2026-12-20&completed=false&listId=list-work&limit=10",
      ),
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.count).toBe(1);
    expect(body.total).toBe(1);
    expect(body.tasks[0].id).toBe("task-1");
    expect(body.sha).toBe("1");
  });

  it("validates payload and sanitizes unsafe links on POST /api/v1/tasks", async () => {
    const badRes = await postTask(
      new Request("http://localhost/api/v1/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "   " }),
      }),
    );
    expect(badRes.status).toBe(400);

    const okRes = await postTask(
      new Request("http://localhost/api/v1/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Buy coffee",
          date: "2026-12-21",
          priority: "high",
          link: "javascript:alert(1)",
        }),
      }),
    );
    expect(okRes.status).toBe(201);
    const body = await okRes.json();
    expect(body.task.title).toBe("Buy coffee");
    expect(body.task.date).toBe("2026-12-21");
    expect(body.task.priority).toBe("high");
    expect(body.task.link).toBeNull();
    expect(body.sha).toBe("2");
  });

  it("retries once on DatabaseConflictError during POST /api/v1/tasks", async () => {
    mockWrite
      .mockRejectedValueOnce(new MockConflictError())
      .mockImplementationOnce(async (nextDoc: TaskryDocument) => ({
        document: nextDoc,
        sha: "3",
      }));

    const res = await postTask(
      new Request("http://localhost/api/v1/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Retry task" }),
      }),
    );
    expect(res.status).toBe(201);
    expect(mockRead).toHaveBeenCalledTimes(2);
    expect(mockWrite).toHaveBeenCalledTimes(2);
    const body = await res.json();
    expect(body.sha).toBe("3");
  });

  it("supports GET, PATCH, DELETE and 404 on /api/v1/tasks/[id]", async () => {
    const missing = await getTaskById(
      new Request("http://localhost/api/v1/tasks/missing"),
      { params: Promise.resolve({ id: "missing" }) },
    );
    expect(missing.status).toBe(404);

    const patched = await patchTask(
      new Request("http://localhost/api/v1/tasks/task-1", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: true }),
      }),
      { params: Promise.resolve({ id: "task-1" }) },
    );
    expect(patched.status).toBe(200);
    const patchedBody = await patched.json();
    expect(patchedBody.task.completed).toBe(true);

    const deleted = await deleteTask(
      new Request("http://localhost/api/v1/tasks/task-1", { method: "DELETE" }),
      { params: Promise.resolve({ id: "task-1" }) },
    );
    expect(deleted.status).toBe(200);
    const deletedBody = await deleted.json();
    expect(deletedBody.deleted).toBe(true);
  });

  it("supports notes CRUD and pinned filter on /api/v1/notes", async () => {
    const listRes = await getNotes(
      new Request("http://localhost/api/v1/notes?pinned=true"),
    );
    expect(listRes.status).toBe(200);
    const listBody = await listRes.json();
    expect(listBody.count).toBe(1);
    expect(listBody.notes[0].id).toBe("note-1");

    const createRes = await postNote(
      new Request("http://localhost/api/v1/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Idea", content: "Build API" }),
      }),
    );
    expect(createRes.status).toBe(201);
    const createBody = await createRes.json();
    expect(createBody.note.title).toBe("Idea");

    const getRes = await getNoteById(
      new Request("http://localhost/api/v1/notes/note-1"),
      { params: Promise.resolve({ id: "note-1" }) },
    );
    expect(getRes.status).toBe(200);

    const patchRes = await patchNote(
      new Request("http://localhost/api/v1/notes/note-1", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pinned: false }),
      }),
      { params: Promise.resolve({ id: "note-1" }) },
    );
    expect(patchRes.status).toBe(200);
    const patchBody = await patchRes.json();
    expect(patchBody.note.pinned).toBe(false);

    const deleteRes = await deleteNote(
      new Request("http://localhost/api/v1/notes/note-1", { method: "DELETE" }),
      { params: Promise.resolve({ id: "note-1" }) },
    );
    expect(deleteRes.status).toBe(200);
  });

  it("enforces optional TASKRY_API_KEY when configured", async () => {
    process.env.TASKRY_API_KEY = "super-secret-token";

    const unauth = await getTasks(new Request("http://localhost/api/v1/tasks"));
    expect(unauth.status).toBe(401);

    const wrong = await getTasks(
      new Request("http://localhost/api/v1/tasks", {
        headers: { Authorization: "Bearer wrong" },
      }),
    );
    expect(wrong.status).toBe(401);

    const ok = await getTasks(
      new Request("http://localhost/api/v1/tasks", {
        headers: { Authorization: "Bearer super-secret-token" },
      }),
    );
    expect(ok.status).toBe(200);
  });
});
