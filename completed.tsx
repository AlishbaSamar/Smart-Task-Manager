import { useFocusEffect } from '@react-navigation/native';
import { format } from 'date-fns';
import { useCallback, useState } from 'react';
import { FlatList, Image, StyleSheet, Text, View } from 'react-native';
import { getAllTasks } from '../../services/database';
import { Task } from '../../types/task';

export default function CompletedTasksScreen() {
  const [tasks, setTasks] = useState<Task[]>([]);

  const loadTasks = () => {
    const allTasks = getAllTasks();
    setTasks(allTasks.filter(task => task.completed));
  };

  useFocusEffect(
    useCallback(() => {
      loadTasks();
    }, [])
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Completed Tasks</Text>

      {tasks.length === 0 ? (
        <Text style={styles.emptyText}>No completed tasks yet! Keep going 😊</Text>
      ) : (
        <FlatList
          data={tasks}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.taskCard}>
              {item.imagePath && (
                <Image source={{ uri: item.imagePath }} style={styles.taskImage} resizeMode="cover" />
              )}

              <View style={styles.taskInfo}>
                <Text style={styles.taskTitle}>{item.title}</Text>
                {item.description && <Text style={styles.description}>{item.description}</Text>}
                {item.dueDate && (
                  <Text style={styles.dueDate}>
                    Completed on: {format(new Date(item.dueDate), 'MMM d, yyyy')}
                  </Text>
                )}
                <Text style={styles.completedBadge}>✓ Completed</Text>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f5f5f5' },
  title: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 20, color: '#333' },
  emptyText: { fontSize: 18, color: '#666', textAlign: 'center', marginTop: 100 },
  taskCard: { backgroundColor: '#fff', borderRadius: 15, marginBottom: 15, overflow: 'hidden', elevation: 3 },
  taskImage: { width: '100%', height: 200 },
  taskInfo: { padding: 15 },
  taskTitle: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  description: { fontSize: 15, color: '#555', marginVertical: 8 },
  dueDate: { fontSize: 14, color: '#666', marginTop: 10 },
  completedBadge: { fontSize: 16, color: '#28a745', fontWeight: 'bold', marginTop: 10 },
});