
import React, { useState, useEffect, useCallback, memo } from 'react';
import { createRoot } from 'react-dom/client';
import { 
  Plus, 
  Trash2, 
  CheckCircle2, 
  Circle, 
  AlertCircle, 
  Clock, 
  Zap, 
  Coffee,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// --- 类型定义 ---
type QuadrantID = 1 | 2 | 3 | 4;

interface Note {
  id: string;
  content: string;
  quadrant: QuadrantID;
  completed: boolean;
  createdAt: number;
}

const QUADRANT_CONFIGS = [
  { id: 1 as QuadrantID, title: '重要 且 紧急', subtitle: '立即处理', color: 'rose', icon: Zap },
  { id: 2 as QuadrantID, title: '重要 不紧急', subtitle: '制定计划', color: 'blue', icon: Clock },
  { id: 3 as QuadrantID, title: '紧急 不重要', subtitle: '授权他人', color: 'amber', icon: AlertCircle },
  { id: 4 as QuadrantID, title: '不重要 不紧急', subtitle: '尽量不做', color: 'slate', icon: Coffee },
];

// --- 实用工具 ---
const generateSimpleId = () => Math.random().toString(36).substring(2, 9) + Date.now().toString(36).substring(4);

const getStyles = (color: string) => {
  const themes: Record<string, any> = {
    rose: { bg: 'bg-rose-500', border: 'border-rose-100', text: 'text-rose-600', hover: 'hover:bg-rose-600', light: 'bg-rose-50/50' },
    blue: { bg: 'bg-blue-500', border: 'border-blue-100', text: 'text-blue-600', hover: 'hover:bg-blue-600', light: 'bg-blue-50/50' },
    amber: { bg: 'bg-amber-500', border: 'border-amber-100', text: 'text-amber-600', hover: 'hover:bg-amber-600', light: 'bg-amber-50/50' },
    slate: { bg: 'bg-slate-500', border: 'border-slate-100', text: 'text-slate-600', hover: 'hover:bg-slate-600', light: 'bg-slate-50/50' },
  };
  return themes[color];
};

// --- 单个象限组件 ---
const Quadrant = memo(({ config, notes, onAdd, onToggle, onDelete, onClear }: any) => {
  const [text, setText] = useState('');
  const styles = getStyles(config.color);
  const IconComponent = config.icon;

  const handleAdd = () => {
    if (text.trim()) {
      onAdd(text.trim(), config.id);
      setText('');
    }
  };

  const completedCount = notes.filter((n: Note) => n.completed).length;

  return (
    <div className="flex flex-col rounded-3xl border border-slate-100 shadow-sm bg-white overflow-hidden transition-all duration-300 hover:shadow-md h-[400px] md:h-auto">
      {/* 头部 */}
      <div className={`px-5 py-4 flex items-center justify-between border-b border-slate-50 ${styles.light}`}>
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-xl ${styles.bg} text-white shadow-sm`}>
            <IconComponent className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-slate-800 text-sm md:text-base tracking-tight">{config.title}</h2>
            <p className={`text-[10px] uppercase font-bold tracking-widest opacity-80 ${styles.text}`}>
              {config.subtitle}
            </p>
          </div>
        </div>
        {completedCount > 0 && (
          <button 
            onClick={() => onClear(config.id)}
            className="text-[10px] px-2.5 py-1 bg-white hover:bg-rose-50 border border-slate-100 rounded-full text-slate-400 hover:text-rose-500 transition-all font-bold shadow-sm"
          >
            清空已完成
          </button>
        )}
      </div>

      {/* 列表内容区 */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2 scrollbar-thin bg-white">
        <AnimatePresence initial={false}>
          {notes.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-200 py-10">
              <Plus className="w-10 h-10 mb-2 opacity-20" />
              <p className="text-xs font-medium">点击下方开始记录</p>
            </div>
          ) : (
            notes.map((note: Note) => (
              <motion.div
                key={note.id}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={`group flex items-start gap-3 p-3 rounded-2xl border transition-all ${
                  note.completed 
                    ? 'bg-slate-50 border-transparent' 
                    : 'bg-white border-slate-50 hover:border-slate-200 hover:shadow-sm'
                }`}
              >
                <button 
                  onClick={() => onToggle(note.id)}
                  className={`mt-0.5 transition-all transform hover:scale-110 ${note.completed ? 'text-emerald-500' : 'text-slate-300 hover:text-slate-400'}`}
                >
                  {note.completed ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                </button>
                
                <span className={`flex-1 text-sm leading-relaxed ${note.completed ? 'line-through text-slate-400' : 'text-slate-700'}`}>
                  {note.content}
                </span>

                <button 
                  onClick={() => onDelete(note.id)}
                  className="opacity-0 group-hover:opacity-100 p-1 text-slate-300 hover:text-rose-500 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      {/* 输入区域 */}
      <div className="p-4 bg-slate-50/50 border-t border-slate-50">
        <div className="relative group">
          <input 
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            placeholder="打字输入任务..."
            className="w-full pl-4 pr-12 py-3 bg-white border border-slate-200 rounded-2xl text-sm transition-all focus:border-slate-400 focus:shadow-md placeholder:text-slate-300 text-slate-700"
          />
          <button 
            onClick={handleAdd}
            disabled={!text.trim()}
            className={`absolute right-1.5 top-1.5 p-2 rounded-xl transition-all ${
              text.trim() 
                ? `${styles.bg} ${styles.hover} text-white shadow-sm scale-100` 
                : 'bg-slate-100 text-slate-300 scale-90 cursor-not-allowed'
            }`}
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
});

// --- 主应用 ---
const App: React.FC = () => {
  const [notes, setNotes] = useState<Note[]>(() => {
    try {
      const saved = localStorage.getItem('eisenhower_v3_final');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('eisenhower_v3_final', JSON.stringify(notes));
  }, [notes]);

  const addNote = useCallback((content: string, quadrant: QuadrantID) => {
    setNotes(prev => [{
      id: generateSimpleId(),
      content,
      quadrant,
      completed: false,
      createdAt: Date.now()
    }, ...prev]);
  }, []);

  const toggleNote = useCallback((id: string) => {
    setNotes(prev => prev.map(n => n.id === id ? { ...n, completed: !n.completed } : n));
  }, []);

  const deleteNote = useCallback((id: string) => {
    setNotes(prev => prev.filter(n => n.id !== id));
  }, []);

  const clearCompleted = useCallback((quadrant: QuadrantID) => {
    setNotes(prev => prev.filter(n => !(n.quadrant === quadrant && n.completed)));
  }, []);

  return (
    <div className="max-w-7xl mx-auto min-h-screen p-4 md:p-8 flex flex-col">
      <header className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4 px-2">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            效率笔记 <span className="px-2 py-0.5 rounded-lg bg-indigo-600 text-white text-sm font-bold shadow-sm">四象限</span>
          </h1>
          <p className="text-slate-500 text-sm font-medium">Eisenhower Matrix - 掌控你的时间和精力</p>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 bg-white px-4 py-2 rounded-2xl border border-slate-100 shadow-sm">
          <Info className="w-3.5 h-3.5" />
          回车键 (Enter) 快速保存任务
        </div>
      </header>

      <main className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
        {QUADRANT_CONFIGS.map(config => (
          <Quadrant 
            key={config.id}
            config={config}
            notes={notes.filter(n => n.quadrant === config.id)}
            onAdd={addNote}
            onToggle={toggleNote}
            onDelete={deleteNote}
            onClear={clearCompleted}
          />
        ))}
      </main>

      <footer className="mt-12 py-6 border-t border-slate-100 flex justify-center items-center gap-6 text-slate-300 text-[10px] uppercase font-black tracking-widest">
        <span>Focus</span>
        <div className="w-1 h-1 rounded-full bg-slate-200"></div>
        <span>Prioritize</span>
        <div className="w-1 h-1 rounded-full bg-slate-200"></div>
        <span>Execute</span>
      </footer>
    </div>
  );
};

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<App />);
}
