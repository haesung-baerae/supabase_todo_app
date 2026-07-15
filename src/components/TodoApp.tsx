import { useCallback, useEffect, useState } from 'react';
import { supabase, type Category, type Todo } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import {
  ListTodo, Plus, Trash2, LogOut, Check, X, FolderPlus, Tag, Inbox,
} from 'lucide-react';

type Filter = 'all' | 'active' | 'done';

export default function TodoApp() {
  const { user, signOut } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);

  // category form
  const [newCategory, setNewCategory] = useState('');
  const [addingCategory, setAddingCategory] = useState(false);

  // todo form
  const [newTodo, setNewTodo] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number | ''>('');
  const [addingTodo, setAddingTodo] = useState(false);

  const [filter, setFilter] = useState<Filter>('all');
  const [filterCategory, setFilterCategory] = useState<number | 'all'>('all');

  const loadCategories = useCallback(async () => {
    const { data } = await supabase.from('categories').select('*').order('id');
    setCategories(data ?? []);
  }, []);

  const loadTodos = useCallback(async () => {
    const { data } = await supabase
      .from('todos')
      .select('*')
      .order('created_at', { ascending: false });
    setTodos(data ?? []);
  }, []);

  useEffect(() => {
    (async () => {
      setLoading(true);
      await Promise.all([loadCategories(), loadTodos()]);
      setLoading(false);
    })();
  }, [loadCategories, loadTodos]);

  const addCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = newCategory.trim();
    if (!name) return;
    setAddingCategory(true);
    const { data } = await supabase
      .from('categories')
      .insert({ name })
      .select()
      .single();
    if (data) setCategories((prev) => [...prev, data]);
    setNewCategory('');
    setAddingCategory(false);
  };

  const deleteCategory = async (id: number) => {
    await supabase.from('categories').delete().eq('id', id);
    setCategories((prev) => prev.filter((c) => c.id !== id));
    // FK ON DELETE SET NULL will null category_id on todos server-side; sync locally
    setTodos((prev) => prev.map((t) => (t.category_id === id ? { ...t, category_id: null } : t)));
    if (selectedCategory === id) setSelectedCategory('');
    if (filterCategory === id) setFilterCategory('all');
  };

  const addTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = newTodo.trim();
    if (!title) return;
    setAddingTodo(true);
    const payload: Record<string, unknown> = { title };
    if (selectedCategory !== '') payload.category_id = Number(selectedCategory);
    const { data } = await supabase.from('todos').insert(payload).select().single();
    if (data) setTodos((prev) => [data, ...prev]);
    setNewTodo('');
    setAddingTodo(false);
  };

  const toggleTodo = async (todo: Todo) => {
    const next = !todo.is_done;
    setTodos((prev) => prev.map((t) => (t.id === todo.id ? { ...t, is_done: next } : t)));
    await supabase.from('todos').update({ is_done: next }).eq('id', todo.id);
  };

  const deleteTodo = async (id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
    await supabase.from('todos').delete().eq('id', id);
  };

  const categoryName = (id: number | null) =>
    id == null ? '카테고리 없음' : categories.find((c) => c.id === id)?.name ?? '카테고리 없음';

  const filtered = todos.filter((t) => {
    if (filter === 'active' && t.is_done) return false;
    if (filter === 'done' && !t.is_done) return false;
    if (filterCategory !== 'all' && t.category_id !== filterCategory) return false;
    return true;
  });

  const activeCount = todos.filter((t) => !t.is_done).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-md shadow-blue-600/30">
              <ListTodo className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900 leading-tight">TaskFlow</h1>
              <p className="text-xs text-slate-500">{activeCount}개 남은 할 일</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-600 hidden sm:block max-w-[180px] truncate">
              {user?.email}
            </span>
            <button
              onClick={signOut}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              로그아웃
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        {/* Add Todo */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 mb-6">
          <form onSubmit={addTodo} className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={newTodo}
              onChange={(e) => setNewTodo(e.target.value)}
              placeholder="새 할 일을 입력하세요"
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value === '' ? '' : Number(e.target.value))}
              className="px-3 py-2.5 rounded-xl border border-slate-200 text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all sm:w-40"
            >
              <option value="">카테고리 없음</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <button
              type="submit"
              disabled={addingTodo}
              className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 active:scale-[0.98] transition-all disabled:opacity-60 flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              추가
            </button>
          </form>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          {(['all', 'active', 'done'] as Filter[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                filter === f
                  ? 'bg-slate-900 text-white'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {f === 'all' ? '전체' : f === 'active' ? '진행 중' : '완료'}
            </button>
          ))}
          <div className="w-px h-6 bg-slate-200 mx-1" />
          <select
            value={filterCategory === 'all' ? 'all' : String(filterCategory)}
            onChange={(e) =>
              setFilterCategory(e.target.value === 'all' ? 'all' : Number(e.target.value))
            }
            className="px-3 py-1.5 rounded-lg text-sm font-medium bg-white text-slate-600 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">모든 카테고리</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        {/* Todo list */}
        {loading ? (
          <div className="text-center py-16 text-slate-400 text-sm">불러오는 중…</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <Inbox className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-400 text-sm">
              {todos.length === 0 ? '아직 할 일이 없습니다. 첫 할 일을 추가해 보세요!' : '조건에 맞는 할 일이 없습니다.'}
            </p>
          </div>
        ) : (
          <ul className="space-y-2">
            {filtered.map((todo) => (
              <li
                key={todo.id}
                className="group bg-white rounded-xl border border-slate-200 px-4 py-3 flex items-center gap-3 hover:shadow-sm transition-all"
              >
                <button
                  onClick={() => toggleTodo(todo)}
                  className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                    todo.is_done
                      ? 'bg-blue-600 border-blue-600'
                      : 'border-slate-300 hover:border-blue-500'
                  }`}
                >
                  {todo.is_done && <Check className="w-3.5 h-3.5 text-white" />}
                </button>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium truncate ${todo.is_done ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                    {todo.title}
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-400 mt-0.5">
                    <Tag className="w-3 h-3" />
                    {categoryName(todo.category_id)}
                  </span>
                </div>
                <button
                  onClick={() => deleteTodo(todo.id)}
                  className="flex-shrink-0 p-1.5 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        )}

        {/* Categories manager */}
        <section className="mt-10">
          <h2 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
            <FolderPlus className="w-4 h-4" />
            카테고리 관리
          </h2>
          <form onSubmit={addCategory} className="flex gap-2 mb-3">
            <input
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="새 카테고리 이름"
              className="flex-1 px-4 py-2 rounded-xl border border-slate-200 text-slate-900 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
            <button
              type="submit"
              disabled={addingCategory}
              className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:scale-[0.98] transition-all disabled:opacity-60 flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              추가
            </button>
          </form>
          {categories.length === 0 ? (
            <p className="text-sm text-slate-400">카테고리가 없습니다.</p>
          ) : (
            <ul className="space-y-1.5">
              {categories.map((c) => (
                <li
                  key={c.id}
                  className="group bg-white rounded-lg border border-slate-200 px-3 py-2 flex items-center justify-between"
                >
                  <span className="text-sm text-slate-700 font-medium">{c.name}</span>
                  <button
                    onClick={() => deleteCategory(c.id)}
                    className="p-1 rounded-md text-slate-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
