import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { categoryAPI, artAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useUpload } from '../context/UploadContext';

function Zone() {
  const { categoryId } = useParams();
  const { user } = useAuth();
  const { openUpload } = useUpload();
  const [category, setCategory] = useState(null);
  const [arts, setArts] = useState([]);
  const [phase, setPhase] = useState('');
  const [loading, setLoading] = useState(true);

  const phases = ['Beginner', 'Intermediate', 'Advanced', 'Master'];
  const phaseEmojis = { Beginner: '🌱', Intermediate: '🌿', Advanced: '🌳', Master: '👑' };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [catRes, artsRes] = await Promise.all([
          categoryAPI.getOne(categoryId),
          categoryAPI.getArts(categoryId, phase ? { phase } : {})
        ]);
        setCategory(catRes.data);
        setArts(artsRes.data);
      } catch (err) {
        console.error('Zone error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [categoryId, phase]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-16">
        <div className="animate-spin text-6xl">🌳</div>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-16">
        <p className="text-gray-400 text-xl">Zone not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 px-4 pb-12">
      <div className="max-w-6xl mx-auto">
        <div
          className="glass rounded-2xl p-6 mb-6 glow-border"
          style={{ borderColor: category.color_3d + '40' }}
        >
          <div className="flex items-center gap-4">
            <span className="text-5xl">{category.icon}</span>
            <div>
              <h1 className="text-3xl font-bold" style={{ color: category.color_3d }}>{category.name}</h1>
              <p className="text-gray-400 mt-1">{category.description}</p>
              <p className="text-sm text-gray-500 mt-2">{category.artCount} artworks in this zone</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mt-4">
            <button
              onClick={() => setPhase('')}
              className={`px-4 py-2 rounded-full text-sm transition-all ${!phase ? 'bg-white/20 text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}
            >
              All
            </button>
            {phases.map(p => (
              <button
                key={p}
                onClick={() => setPhase(p)}
                className={`px-4 py-2 rounded-full text-sm transition-all ${phase === p ? 'bg-white/20 text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}
              >
                {phaseEmojis[p]} {p}
              </button>
            ))}
            {user && (
              <button
                onClick={() => openUpload(categoryId)}
                className="ml-auto px-4 py-2 rounded-full text-sm bg-tree-accent hover:bg-purple-600 text-white transition-all"
              >
                + Add to {category.name}
              </button>
            )}
          </div>
        </div>

        {arts.length === 0 ? (
          <div className="text-center py-16 glass rounded-2xl">
            <span className="text-6xl">{category.icon}</span>
            <p className="text-gray-400 mt-4 text-lg">
              No {phase ? phase.toLowerCase() : ''} {category.name.toLowerCase()} arts yet. Be the first!
            </p>
            {user && (
              <button
                onClick={() => openUpload(categoryId)}
                className="mt-4 bg-tree-accent hover:bg-purple-600 text-white px-6 py-3 rounded-full font-medium transition-all"
              >
                Upload Your Art
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {arts.map(art => (
              <Link
                key={art.id}
                to={`/art/${art.id}`}
                className="glass rounded-xl overflow-hidden hover:scale-[1.02] transition-all group"
              >
                <div className="relative">
                  {art.file_type === 'video' ? (
                    <video src={`/uploads/${art.file_path}`} className="w-full h-48 object-cover" muted />
                  ) : (
                    <img src={`/uploads/${art.file_path}`} alt={art.title} className="w-full h-48 object-cover group-hover:opacity-80 transition-opacity" />
                  )}
                  <span className="absolute top-2 right-2 px-2 py-1 rounded-full bg-black/60 text-xs">
                    {phaseEmojis[art.phase]} {art.phase}
                  </span>
                </div>
                <div className="p-3">
                  <h3 className="font-medium truncate">{art.title}</h3>
                  <div className="flex items-center gap-2 mt-1 text-xs text-gray-400">
                    <span>{art.username}</span>
                    <span>•</span>
                    <span>❤️ {art.likes_count || 0}</span>
                    <span>•</span>
                    <span>💬 {art.comments_count || 0}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Zone;
