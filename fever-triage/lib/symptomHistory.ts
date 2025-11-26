// Symptom History Service - localStorage-based tracking for returning users
import { SymptomTrendResponse, analyzeSymptomTrend } from './api';

const STORAGE_KEY = 'fever_triage_symptom_history';
const MAX_ENTRIES = 50; // Keep last 50 entries

export interface SymptomHistoryEntry {
  id: string;
  timestamp: string;
  temperature: number;
  symptoms: string[];
  severity: string;
  notes?: string;
}

export interface StoredHistory {
  userId: string;
  entries: SymptomHistoryEntry[];
  lastUpdated: string;
}

export function getUserId(): string {
  // Get or create a persistent user ID for anonymous users
  let userId = localStorage.getItem('fever_triage_user_id');
  if (!userId) {
    userId = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    localStorage.setItem('fever_triage_user_id', userId);
  }
  return userId;
}

export function getSymptomHistory(): SymptomHistoryEntry[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    
    const history: StoredHistory = JSON.parse(stored);
    return history.entries || [];
  } catch (error) {
    console.error('Error reading symptom history:', error);
    return [];
  }
}

export function addSymptomEntry(entry: Omit<SymptomHistoryEntry, 'timestamp' | 'id'>): SymptomHistoryEntry {
  const newEntry: SymptomHistoryEntry = {
    ...entry,
    id: 'entry_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
    timestamp: new Date().toISOString(),
  };
  
  try {
    const history = getSymptomHistory();
    history.push(newEntry);
    
    // Keep only the last MAX_ENTRIES
    const trimmedHistory = history.slice(-MAX_ENTRIES);
    
    const stored: StoredHistory = {
      userId: getUserId(),
      entries: trimmedHistory,
      lastUpdated: new Date().toISOString(),
    };
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
    return newEntry;
  } catch (error) {
    console.error('Error saving symptom entry:', error);
    return newEntry;
  }
}

export function clearSymptomHistory(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Error clearing symptom history:', error);
  }
}

export function getRecentEntries(hours: number = 72): SymptomHistoryEntry[] {
  const history = getSymptomHistory();
  const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
  
  return history.filter(entry => entry.timestamp >= cutoff);
}

export function getEntriesForLastNDays(days: number = 7): SymptomHistoryEntry[] {
  const history = getSymptomHistory();
  const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
  
  return history.filter(entry => entry.timestamp >= cutoff);
}

export async function analyzeTrend(): Promise<SymptomTrendResponse | null> {
  const entries = getRecentEntries(72); // Last 72 hours
  
  if (entries.length < 2) {
    return null;
  }
  
  try {
    const userId = getUserId();
    return await analyzeSymptomTrend(userId, entries);
  } catch (error) {
    console.error('Error analyzing symptom trend:', error);
    return null;
  }
}

export function getTemperatureHistory(): { timestamp: string; temperature: number }[] {
  const history = getSymptomHistory();
  return history.map(entry => ({
    timestamp: entry.timestamp,
    temperature: entry.temperature,
  }));
}

export function getSeverityHistory(): { timestamp: string; severity: string }[] {
  const history = getSymptomHistory();
  return history.map(entry => ({
    timestamp: entry.timestamp,
    severity: entry.severity,
  }));
}

export function hasRecentAssessment(withinHours: number = 24): boolean {
  const recentEntries = getRecentEntries(withinHours);
  return recentEntries.length > 0;
}

export function getLastAssessment(): SymptomHistoryEntry | null {
  const history = getSymptomHistory();
  return history.length > 0 ? history[history.length - 1] : null;
}

// Format date for display
export function formatEntryDate(timestamp: string): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);
  
  if (diffHours < 1) {
    return 'Just now';
  } else if (diffHours < 24) {
    return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  } else if (diffDays < 7) {
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  } else {
    return date.toLocaleDateString();
  }
}
