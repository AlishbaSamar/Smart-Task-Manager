import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import * as LegacyFileSystem from 'expo-file-system/legacy';
import { documentDirectory } from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import * as Notifications from 'expo-notifications';
import { router, useLocalSearchParams } from 'expo-router';
import * as SQLite from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function AddTaskScreen() {
  const params = useLocalSearchParams() as { editTaskId?: string };
  const taskId = params.editTaskId ? parseInt(params.editTaskId) : null;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [imagePath, setImagePath] = useState<string | null>(null);

  const db = SQLite.openDatabaseSync('smartTaskManager.db');

  useEffect(() => {
    if (taskId) {
      try {
        const result = db.getAllSync('SELECT * FROM tasks WHERE id = ?;', [taskId]);
        if (result.length > 0) {
          const task = result[0] as any;
          setTitle(task.title || '');
          setDescription(task.description || '');
          setPriority(task.priority || 'medium');
          setImagePath(task.imagePath || null);
          if (task.dueDate) {
            setDueDate(new Date(task.dueDate));
          }
        }
      } catch (error) {
        console.log('Load task error:', error);
      }
    }
  }, [taskId]);

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (permissionResult.granted === false) {
      Alert.alert('Permission Required', 'Please allow access to photos');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      const asset = result.assets[0];
      const originalUri = asset.uri;

      let fileName = originalUri.split('/').pop() || `task-image-${Date.now()}.jpg`;

      const documentDir = documentDirectory!;
      const newPath = documentDir + fileName;

      try {
        await LegacyFileSystem.copyAsync({
          from: originalUri,
          to: newPath,
        });

        setImagePath(newPath);
        Alert.alert('Success', 'Image attached successfully!');
      } catch (error) {
        console.log('Image copy error:', error);
        Alert.alert('Error', 'Could not save image');
      }
    }
  };

  const saveTask = async () => {
    if (title.trim() === '') {
      Alert.alert('Error', 'Please enter a title');
      return;
    }

    try {
      if (taskId) {
        db.runSync(
          'UPDATE tasks SET title = ?, description = ?, dueDate = ?, priority = ?, imagePath = ? WHERE id = ?;',
          [
            title,
            description || null,
            dueDate ? format(dueDate, 'yyyy-MM-dd') : null,
            priority,
            imagePath,
            taskId,
          ]
        );
        Alert.alert('Success', 'Task updated!', [{ text: 'OK', onPress: () => router.back() }]);
      } else {
        db.runSync(
          'INSERT INTO tasks (title, description, dueDate, priority, completed, imagePath) VALUES (?, ?, ?, ?, ?, ?);',
          [
            title,
            description || null,
            dueDate ? format(dueDate, 'yyyy-MM-dd') : null,
            priority,
            0,
            imagePath,
          ]
        );
        Alert.alert('Success', 'Task added!', [{ text: 'OK', onPress: () => router.back() }]);
      }

      // UNIQUE FEATURE: Local notification if due date is set
      if (dueDate) {
        const triggerDate = new Date(dueDate);
        triggerDate.setHours(9, 0, 0, 0);

        await Notifications.scheduleNotificationAsync({
          content: {
            title: 'Task Due Today! 📅',
            body: title,
            sound: true,
          },
          trigger: { type: 'date', date: triggerDate } as Notifications.NotificationTriggerInput,  // ← Fixed TypeScript error
        });
      }
    } catch (error) {
      console.log('Save error:', error);
      Alert.alert('Error', 'Could not save task');
    }
  };

  return (
    <KeyboardAvoidingView 
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
    >
      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 20 }}>
        <Text style={styles.title}>{taskId ? 'Edit Task' : 'Add New Task'}</Text>

        <Text style={styles.label}>Title *</Text>
        <TextInput style={styles.input} value={title} onChangeText={setTitle} placeholder="Enter title" />

        <Text style={styles.label}>Description</Text>
        <TextInput style={[styles.input, styles.multiline]} value={description} onChangeText={setDescription} multiline placeholder="Enter description" />

        <Text style={styles.label}>Due Date</Text>
        <TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)}>
          <Text style={styles.dateText}>
            {dueDate ? format(dueDate, 'PPP') : 'Tap to select'}
          </Text>
        </TouchableOpacity>

        {showDatePicker && (
          <DateTimePicker
            value={dueDate || new Date()}
            mode="date"
            onChange={(event, selectedDate) => {
              setShowDatePicker(false);
              if (selectedDate) setDueDate(selectedDate);
            }}
          />
        )}

        <Text style={styles.label}>Priority</Text>
        <View style={styles.priorityContainer}>
          {(['low', 'medium', 'high'] as const).map((p) => (
            <TouchableOpacity
              key={p}
              style={[
                styles.priorityButton,
                priority === p && styles.prioritySelected,
                p === 'low' && { backgroundColor: '#28a745' },
                p === 'medium' && { backgroundColor: '#ffc107' },
                p === 'high' && { backgroundColor: '#dc3545' },
              ]}
              onPress={() => setPriority(p)}
            >
              <Text style={styles.priorityText}>{p.toUpperCase()}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Image</Text>
        <TouchableOpacity style={styles.imageButton} onPress={pickImage}>
          <Text style={styles.imageButtonText}>Choose from Gallery</Text>
        </TouchableOpacity>

        {imagePath && <Image source={{ uri: imagePath }} style={styles.previewImage} resizeMode="cover" />}
      </ScrollView>

      {/* Sticky Save Button */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.saveButton} onPress={saveTask}>
          <Text style={styles.saveButtonText}>Save Task</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  title: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginVertical: 30 },
  label: { fontSize: 16, fontWeight: '600', marginTop: 20, marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 10, padding: 15, fontSize: 16 },
  multiline: { height: 100, textAlignVertical: 'top' },
  dateButton: { padding: 15, backgroundColor: '#f0f0f0', borderRadius: 10 },
  dateText: { fontSize: 16, color: '#333' },
  priorityContainer: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 10 },
  priorityButton: { padding: 15, borderRadius: 10, flex: 1, marginHorizontal: 5, alignItems: 'center' },
  prioritySelected: { borderWidth: 3, borderColor: '#000' },
  priorityText: { color: '#fff', fontWeight: 'bold' },
  imageButton: { backgroundColor: '#007AFF', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  imageButtonText: { color: '#fff', fontWeight: 'bold' },
  previewImage: { width: '100%', height: 250, borderRadius: 10, marginTop: 20 },
  footer: { padding: 20, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#eee' },
  saveButton: { backgroundColor: '#28a745', padding: 18, borderRadius: 10, alignItems: 'center' },
  saveButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
});