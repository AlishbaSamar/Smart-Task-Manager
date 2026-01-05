import { SQLiteProvider } from 'expo-sqlite';
import React from 'react';
import { initDatabase } from '../services/database'; // ← added .ts

export function DatabaseProvider({ children }: { children: React.ReactNode }) {
  return (
    <SQLiteProvider databaseName="smartTaskManager.db" onInit={initDatabase}>
      {children}
    </SQLiteProvider>
  );
}