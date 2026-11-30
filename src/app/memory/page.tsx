'use client';

import React, { useState, useEffect } from 'react';
import { MemoryItem } from '@/types';
import { 
  Brain, 
  Plus, 
  Trash2, 
  Edit3, 
  Check, 
  X, 
  Search, 
  Tag, 
  Sparkles, 
  Clock, 
  User, 
  Target, 
  Heart, 
  Users, 
  CheckSquare 
} from 'lucide-react';

export default function MemoryPage() {
  const [memories, setMemories] = useState<MemoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  
  // Add state
  const [isAdding, setIsAdding] = useState(false);
  const [newFact, setNewFact] = useState('');
  const [newCategory, setNewCategory] = useState<MemoryItem['category']>('personal');

  // Edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editFact, setEditFact] = useState('');
  const [editCategory, setEditCategory] = useState<MemoryItem['category']>('personal');

  // Fetch memories
  const fetchMemories = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/memory');
      const data = await res.json();
      if (data.memories) {
        setMemories(data.memories);
      }
    } catch (e) {
      console.error('Error fetching memories:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMemories();
  }, []);

  // Handle Create
  const handleAddMemory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFact.trim()) return;

    try {
      const res = await fetch('/api/memory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fact: newFact, category: newCategory }),
      });
      const data = await res.json();
      if (data.success && data.memory) {
        setMemories((prev) => [data.memory, ...prev]);
        setNewFact('');
        setIsAdding(false);
      }
    } catch (err) {
      console.error('Failed to add memory:', err);
    }
  };

  // Handle Update
  const handleUpdateMemory = async (id: string) => {
    if (!editFact.trim()) return;

    try {
      const res = await fetch('/api/memory', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, fact: editFact, category: editCategory }),
      });
      const data = await res.json();
      if (data.success && data.memory) {
        setMemories((prev) => prev.map((m) => (m.id === id ? data.memory : m)));
        setEditingId(null);
      }
    } catch (err) {
      console.error('Failed to update memory:', err);
    }
  };

  // Handle Delete
  const handleDeleteMemory = async (id: string) => {
    try {
      const res = await fetch(`/api/memory?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        setMemories((prev) => prev.filter((m) => m.id !== id));
      }
    } catch (err) {
      console.error('Failed to delete memory:', err);
    }
  };

  // Filtered memories
  const filteredMemories = memories.filter((item) => {
    const matchesSearch = item.fact.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = [
    { id: 'all', label: 'All Synapses', icon: Brain },
    { id: 'personal', label: 'Personal', icon: User },
    { id: 'goal', label: 'Goals', icon: Target },
    { id: 'preference', label: 'Preferences', icon: Heart },
    { id: 'people', label: 'People', icon: Users },
    { id: 'task', label: 'Tasks', icon: CheckSquare },
  ];

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto w-full">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-ultron-border pb-5">
        <div>
          <div className="flex items-center gap-2">
            <Brain className="w-6 h-6 text-ultron-red animate-pulse" />
            <h1 className="text-2xl font-black tracking-wide text-white">
              ULTRON SYNAPTIC MEMORY
            </h1>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Personal intelligence vault. Memories are automatically learned from conversations and injected into every prompt.
          </p>
        </div>

        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-2 bg-gradient-to-r from-ultron-red to-ultron-darkred hover:from-[#ff4d63] hover:to-ultron-red text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-glow-red transition-all self-start sm:self-auto"
        >
          {isAdding ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {isAdding ? 'Cancel' : 'Teach Ultron a Fact'}
        </button>
      </div>

      {/* Add Memory Panel */}
      {isAdding && (
        <form
          onSubmit={handleAddMemory}
          className="bg-ultron-card border border-ultron-red/50 rounded-2xl p-5 shadow-glow-red flex flex-col gap-4 animate-in fade-in duration-300"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-ultron-red flex items-center gap-1.5 uppercase">
              <Sparkles className="w-4 h-4" /> Encode New Long-Term Memory
            </span>
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as any)}
              className="bg-black border border-ultron-border rounded-lg text-xs text-zinc-200 px-3 py-1.5 focus:border-ultron-red focus:outline-none"
            >
              <option value="personal">Personal Fact</option>
              <option value="goal">Goal</option>
              <option value="preference">Preference</option>
              <option value="people">People / Network</option>
              <option value="task">Task / Routine</option>
              <option value="general">General</option>
            </select>
          </div>

          <textarea
            value={newFact}
            onChange={(e) => setNewFact(e.target.value)}
            placeholder="e.g. Boss drinks black coffee, owns a YouTube tech channel, plans to launch an AI SaaS by Q2..."
            rows={3}
            className="w-full bg-black/60 border border-zinc-800 rounded-xl p-3 text-sm text-zinc-100 placeholder-zinc-500 focus:border-ultron-red focus:outline-none"
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="text-xs text-zinc-400 hover:text-white px-3 py-1.5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!newFact.trim()}
              className="text-xs font-semibold bg-ultron-red hover:bg-[#ff4d63] text-white px-4 py-2 rounded-lg shadow-glow-red disabled:opacity-50 transition-all"
            >
              Commit to Neural Memory
            </button>
          </div>
        </form>
      )}

      {/* Search & Category Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Boss's memories..."
            className="w-full bg-ultron-card border border-zinc-800 rounded-xl pl-9 pr-4 py-2 text-xs text-zinc-200 placeholder-zinc-500 focus:border-ultron-red focus:outline-none"
          />
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-ultron-red/20 text-ultron-red border border-ultron-red/50 shadow-glow-red'
                    : 'bg-zinc-900/60 text-zinc-400 border border-zinc-800 hover:text-zinc-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Memories Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="w-10 h-10 rounded-full border-2 border-ultron-red border-t-transparent animate-spin" />
          <span className="text-xs font-mono text-zinc-500">Accessing neural vaults...</span>
        </div>
      ) : filteredMemories.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 border border-dashed border-zinc-800 rounded-2xl bg-ultron-card/40 text-center px-4">
          <Brain className="w-12 h-12 text-zinc-600 mb-3" />
          <h3 className="text-sm font-semibold text-zinc-300">No memories match your query</h3>
          <p className="text-xs text-zinc-500 max-w-sm mt-1">
            Talk to Ultron in the voice chat to automatically form memories, or click &ldquo;Teach Ultron a Fact&rdquo; above.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredMemories.map((mem) => {
            const isEditing = editingId === mem.id;

            return (
              <div
                key={mem.id}
                className="bg-ultron-card border border-ultron-border hover:border-ultron-red/60 rounded-xl p-4 flex flex-col justify-between gap-3 transition-all hover:shadow-glow-red group"
              >
                {/* Card Top: Category & Actions */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-mono uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-ultron-red/10 text-ultron-red border border-ultron-red/30">
                      {mem.category}
                    </span>
                    {mem.source && (
                      <span className="text-[10px] font-mono text-zinc-500">
                        • {mem.source}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => {
                        if (isEditing) {
                          setEditingId(null);
                        } else {
                          setEditingId(mem.id);
                          setEditFact(mem.fact);
                          setEditCategory(mem.category);
                        }
                      }}
                      className="p-1.5 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                      title="Edit Memory"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteMemory(mem.id)}
                      className="p-1.5 rounded-md text-zinc-400 hover:text-ultron-red hover:bg-zinc-800 transition-colors"
                      title="Delete Memory"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Card Content: Text or Edit Form */}
                {isEditing ? (
                  <div className="flex flex-col gap-2">
                    <textarea
                      value={editFact}
                      onChange={(e) => setEditFact(e.target.value)}
                      className="w-full bg-black border border-ultron-red rounded-lg p-2 text-xs text-zinc-100 focus:outline-none"
                      rows={2}
                    />
                    <div className="flex items-center justify-between">
                      <select
                        value={editCategory}
                        onChange={(e) => setEditCategory(e.target.value as any)}
                        className="bg-zinc-900 border border-zinc-700 rounded text-[11px] text-zinc-300 px-2 py-1"
                      >
                        <option value="personal">Personal</option>
                        <option value="goal">Goal</option>
                        <option value="preference">Preference</option>
                        <option value="people">People</option>
                        <option value="task">Task</option>
                        <option value="general">General</option>
                      </select>
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => setEditingId(null)}
                          className="text-[11px] text-zinc-400 hover:text-white px-2 py-1"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => handleUpdateMemory(mem.id)}
                          className="flex items-center gap-1 text-[11px] bg-ultron-red text-white px-2.5 py-1 rounded shadow-glow-red"
                        >
                          <Check className="w-3 h-3" /> Save
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-zinc-200 leading-relaxed font-sans">
                    {mem.fact}
                  </p>
                )}

                {/* Card Footer: Timestamp */}
                <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500 pt-1 border-t border-zinc-900">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(mem.updatedAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                  <span>SYNAPSE ACTIVE</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
