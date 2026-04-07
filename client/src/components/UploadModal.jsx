import { useState, useEffect } from 'react';
import { useUpload } from '../context/UploadContext';
import { useAuth } from '../context/AuthContext';
import { artAPI, categoryAPI } from '../services/api';

function UploadModal() {
  const { isOpen, preselectedCategory, closeUpload } = useUpload();
  const { user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    category_id: preselectedCategory || '',
    phase: 'Beginner',
    file: null
  });
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      categoryAPI.getAll().then(({ data }) => setCategories(data)).catch(() => {});
      if (preselectedCategory) {
        setForm(prev => ({ ...prev, category_id: preselectedCategory }));
      }
    }
  }, [isOpen, preselectedCategory]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setForm({ ...form, file });
      const url = URL.createObjectURL(file);
      setPreview(url);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;
    if (!form.title || !form.category_id || !form.file) {
      setError('Title, category, and file are required');
      return;
    }

    setLoading(true);
    setError('');

    const formData = new FormData();
    formData.append('title', form.title);
    formData.append('description', form.description);
    formData.append('category_id', form.category_id);
    formData.append('phase', form.phase);
    formData.append('file', form.file);

    try {
      await artAPI.create(formData);
      closeUpload();
      setForm({ title: '', description: '', category_id: '', phase: 'Beginner', file: null });
      setPreview(null);
      window.location.reload();
    } catch (err) {
      setError(err.response?.data?.error || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !user) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="glass rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 glow-border">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold glow-text">🎨 Upload Your Art</h2>
          <button onClick={closeUpload} className="text-gray-400 hover:text-white text-2xl">&times;</button>
        </div>

        {error && (
          <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-3 mb-4 text-sm text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Title *</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-tree-accent focus:outline-none"
              placeholder="Give your art a name"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-tree-accent focus:outline-none resize-none"
              rows={3}
              placeholder="Tell the story behind your art..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Category *</label>
            <select
              value={form.category_id}
              onChange={(e) => setForm({ ...form, category_id: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-tree-accent focus:outline-none"
              required
            >
              <option value="">Select a category</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Your Phase</label>
            <select
              value={form.phase}
              onChange={(e) => setForm({ ...form, phase: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-tree-accent focus:outline-none"
            >
              <option value="Beginner">🌱 Beginner</option>
              <option value="Intermediate">🌿 Intermediate</option>
              <option value="Advanced">🌳 Advanced</option>
              <option value="Master">👑 Master</option>
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">File * (Image or Video, max 50MB)</label>
            <div className="border-2 border-dashed border-white/20 rounded-lg p-6 text-center hover:border-tree-accent transition-colors cursor-pointer">
              <input
                type="file"
                accept="image/*,video/*"
                onChange={handleFileChange}
                className="hidden"
                id="file-upload"
                required
              />
              <label htmlFor="file-upload" className="cursor-pointer">
                {preview ? (
                  <img src={preview} alt="Preview" className="max-h-48 mx-auto rounded-lg" />
                ) : (
                  <>
                    <span className="text-3xl">📁</span>
                    <p className="text-gray-400 text-sm mt-2">Click to upload or drag & drop</p>
                  </>
                )}
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-tree-accent hover:bg-purple-600 disabled:opacity-50 text-white py-3 rounded-lg font-semibold transition-all hover:scale-[1.02]"
          >
            {loading ? 'Uploading...' : '🌳 Share Your Art'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default UploadModal;
