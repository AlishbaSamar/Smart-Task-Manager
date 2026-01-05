export interface Task {
  id: number;                    // Unique number for each task (automatic)
  title: string;                 // Task name, like "Buy groceries"
  description: string;           // Extra details about the task
  dueDate: string | null;        // Date like "2026-01-15", or null if no date
  priority: 'low' | 'medium' | 'high';  // Priority level
  completed: boolean;            // true if task is done, false if not
  imagePath: string | null;      // Path to the image file, or null if no image
}