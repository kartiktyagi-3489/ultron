import fs from 'fs';
import path from 'path';
import { MemoryItem } from '@/types';

const MEMORY_FILE_PATH = path.join(process.cwd(), 'data', 'memory.json');

// Default initial memories so Ultron immediately knows you
const DEFAULT_MEMORIES: MemoryItem[] = [
  {
    id: 'mem-1',
    category: 'personal',
    fact: 'Calls the user "Boss". The user is an ambitious tech builder and creator.',
    source: 'Core Directives',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'mem-2',
    category: 'preference',
    fact: 'Prefers confident, intelligent, slightly dramatic responses. Enjoys Hinglish tone when spoken to in Hinglish.',
    source: 'Core Directives',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'mem-3',
    category: 'goal',
    fact: 'Building high-impact software, scaling YouTube tech content, and keeping sharp market awareness.',
    source: 'Ultron Initialization',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'mem-4',
    category: 'task',
    fact: 'Review morning market briefs and YouTube comment replies before approving.',
    source: 'Ultron Initialization',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
];

// In-memory fallback if filesystem is read-only (e.g. Vercel serverless)
let inMemoryCache: MemoryItem[] | null = null;

function ensureDataDirectory() {
  try {
    const dir = path.dirname(MEMORY_FILE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  } catch (err) {
    // Non-fatal if read-only
  }
}

export function getAllMemories(): MemoryItem[] {
  if (inMemoryCache) {
    return inMemoryCache;
  }

  try {
    ensureDataDirectory();
    if (fs.existsSync(MEMORY_FILE_PATH)) {
      const data = fs.readFileSync(MEMORY_FILE_PATH, 'utf-8');
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed) && parsed.length > 0) {
        inMemoryCache = parsed;
        return parsed;
      }
    }
    // Initialize with default
    saveAllMemories(DEFAULT_MEMORIES);
    inMemoryCache = [...DEFAULT_MEMORIES];
    return DEFAULT_MEMORIES;
  } catch (e) {
    console.warn("Could not read memory from disk, using fallback:", e);
    inMemoryCache = [...DEFAULT_MEMORIES];
    return inMemoryCache;
  }
}

export function saveAllMemories(memories: MemoryItem[]): boolean {
  inMemoryCache = memories;
  try {
    ensureDataDirectory();
    fs.writeFileSync(MEMORY_FILE_PATH, JSON.stringify(memories, null, 2), 'utf-8');
    return true;
  } catch (e) {
    console.warn("Could not write memory to disk (normal on serverless read-only filesystem):", e);
    return false;
  }
}

export function addMemory(item: Omit<MemoryItem, 'id' | 'createdAt' | 'updatedAt'>): MemoryItem {
  const memories = getAllMemories();
  const newItem: MemoryItem = {
    ...item,
    id: `mem-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const updated = [newItem, ...memories];
  saveAllMemories(updated);
  return newItem;
}

export function updateMemory(id: string, updates: Partial<Pick<MemoryItem, 'fact' | 'category'>>): MemoryItem | null {
  const memories = getAllMemories();
  const index = memories.findIndex(m => m.id === id);
  if (index === -1) return null;

  memories[index] = {
    ...memories[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  saveAllMemories(memories);
  return memories[index];
}

export function deleteMemory(id: string): boolean {
  const memories = getAllMemories();
  const filtered = memories.filter(m => m.id !== id);
  if (filtered.length === memories.length) return false;
  saveAllMemories(filtered);
  return true;
}

export function getFormattedMemoriesForPrompt(): string {
  const memories = getAllMemories();
  if (!memories.length) return "No stored personal memories yet.";

  return memories
    .map(m => `• [${m.category.toUpperCase()}]: ${m.fact}`)
    .join('\n');
}
