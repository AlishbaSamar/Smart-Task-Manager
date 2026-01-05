import { useFocusEffect } from '@react-navigation/native';
import { format } from 'date-fns';
import { Link, router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { deleteTask, getAllTasks, markAsCompleted } from '../../services/database';
import { Task } from '../../types/task';

export default function ActiveTasksScreen() {
  const [tasks, setTasks] = useState<Task[]>([]);

  const loadTasks = () => {
    const allTasks = getAllTasks();
    setTasks(allTasks.filter(task => !task.completed));
  };

  useFocusEffect(
    useCallback(() => {
      loadTasks();
    }, [])
  );

  const handleComplete = (id: number) => {
    Alert.alert('Complete Task', 'Mark this task as completed?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Complete',
        onPress: () => {
          markAsCompleted(id);
          loadTasks();
        },
      },
    ]);
  };

  const handleDelete = (id: number) => {
    Alert.alert('Delete Task', 'Are you sure? This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteTask(id);
          loadTasks();
        },
      },
    ]);
  };

  const handleEdit = (task: Task) => {
    router.push({
      pathname: '/add-task',
      params: { editTaskId: task.id.toString() },
    });
  };

  const getPriorityColor = (priority: 'low' | 'medium' | 'high') => {
    switch (priority) {
      case 'low': return '#28a745';
      case 'medium': return '#ffc107';
      case 'high': return '#dc3545';
      default: return '#6c757d';
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Active Tasks</Text>

      {tasks.length === 0 ? (
        <Text style={styles.emptyText}>No tasks yet! Tap below to add one 😊</Text>
      ) : (
        <FlatList
          data={tasks}
          keyExtractor={(item) => item.id.toString()}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View style={styles.taskCard}>
              {item.imagePath ? (
                <Image source={{ uri: item.imagePath }} style={styles.taskImage} resizeMode="cover" />
              ) : (
                <View style={styles.placeholderImage}>
                  <Text style={styles.placeholderText}>No Image</Text>
                </View>
              )}

              <View style={styles.taskInfo}>
                <Text style={styles.taskTitle}>{item.title}</Text>
                {item.description ? <Text style={styles.description}>{item.description}</Text> : null}

                <View style={styles.metaRow}>
                  {item.dueDate && (
                    <Text style={styles.dueDate}>Due: {format(new Date(item.dueDate), 'MMM d, yyyy')}</Text>
                  )}
                  <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(item.priority) }]}>
                    <Text style={styles.priorityText}>{item.priority.toUpperCase()}</Text>
                  </View>
                </View>

                <View style={styles.buttonRow}>
                  <TouchableOpacity style={styles.completeBtn} onPress={() => handleComplete(item.id)}>
                    <Text style={styles.btnText}>Complete</Text>
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.editBtn} onPress={() => handleEdit(item)}>
                    <Text style={styles.btnText}>Edit</Text>
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item.id)}>
                    <Text style={styles.btnText}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
        />
      )}

      <Link href="/add-task" asChild>
        <TouchableOpacity style={styles.addButton}>
          <Text style={styles.addButtonText}>+ Add New Task</Text>
        </TouchableOpacity>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f5f5f5' },
  title: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 20, color: '#333' },
  emptyText: { fontSize: 18, color: '#666', textAlign: 'center', marginTop: 100 },
  taskCard: { backgroundColor: '#fff', borderRadius: 15, marginBottom: 20, elevation: 5, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10 },
  taskImage: { width: '100%', height: 200, borderTopLeftRadius: 15, borderTopRightRadius: 15 },
  placeholderImage: { width: '100%', height: 200, backgroundColor: '#e0e0e0', justifyContent: 'center', alignItems: 'center', borderTopLeftRadius: 15, borderTopRightRadius: 15 },
  placeholderText: { color: '#999', fontSize: 16 },
  taskInfo: { padding: 15 },
  taskTitle: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  description: { fontSize: 15, color: '#555', marginVertical: 8 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  dueDate: { fontSize: 14, color: '#666' },
  priorityBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  priorityText: { color: '#fff', fontWeight: 'bold', fontSize: 12 },
  buttonRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 15 },
  completeBtn: { backgroundColor: '#28a745', padding: 12, borderRadius: 8, flex: 1, marginHorizontal: 5, alignItems: 'center' },
  editBtn: { backgroundColor: '#007bff', padding: 12, borderRadius: 8, flex: 1, marginHorizontal: 5, alignItems: 'center' },
  deleteBtn: { backgroundColor: '#dc3545', padding: 12, borderRadius: 8, flex: 1, marginHorizontal: 5, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  addButton: { backgroundColor: '#007AFF', padding: 18, borderRadius: 50, alignItems: 'center', marginTop: 20 },
  addButtonText: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
});