import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase | null = null;

export const getDatabase = () => {
  if (!db) {
    db = SQLite.openDatabaseSync('smartTaskManager.db');
  }
  return db;
};

export const initDatabase = async () => {
  const db = getDatabase();
  try {
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT,
        dueDate TEXT,
        priority TEXT DEFAULT 'medium',
        completed INTEGER DEFAULT 0,
        imagePath TEXT
      );
    `);
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Database init error:', error);
  }
};

export const getAllTasks = () => {
  const db = getDatabase();
  try {
    const result = db.getAllSync('SELECT * FROM tasks ORDER BY id DESC;');
    return result.map((row: any) => ({
      id: row.id,
      title: row.title,
      description: row.description || '',
      dueDate: row.dueDate || null,
      priority: row.priority as 'low' | 'medium' | 'high',
      completed: row.completed === 1,
      imagePath: row.imagePath || null,
    }));
  } catch (error) {
    console.error('Get tasks error:', error);
    return [];
  }
};

export const addTask = (task: any) => {
  const db = getDatabase();
  try {
    db.runSync(
      'INSERT INTO tasks (title, description, dueDate, priority, completed, imagePath) VALUES (?, ?, ?, ?, ?, ?);',
      [
        task.title,
        task.description || null,
        task.dueDate,
        task.priority,
        0,
        task.imagePath,
      ]
    );
  } catch (error) {
    console.error('Add task error:', error);
  }
};

export const updateTask = (task: any) => {
  const db = getDatabase();
  try {
    db.runSync(
      'UPDATE tasks SET title = ?, description = ?, dueDate = ?, priority = ?, imagePath = ? WHERE id = ?;',
      [
        task.title,
        task.description || null,
        task.dueDate,
        task.priority,
        task.imagePath,
        task.id,
      ]
    );
  } catch (error) {
    console.error('Update task error:', error);
  }
};

export const markAsCompleted = (id: number) => {
  const db = getDatabase();
  try {
    db.runSync('UPDATE tasks SET completed = 1 WHERE id = ?;', [id]);
  } catch (error) {
    console.error('Complete error:', error);
  }
};

export const deleteTask = (id: number) => {
  const db = getDatabase();
  try {
    db.runSync('DELETE FROM tasks WHERE id = ?;', [id]);
  } catch (error) {
    console.error('Delete error:', error);
  }
};