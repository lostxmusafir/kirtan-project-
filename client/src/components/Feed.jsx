import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { artAPI, commentAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

function Feed({ categoryId }) {
  const { user } = useAuth();
  const [arts, setArts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState({});

  useEffect(() => {
    const fetchArts = async () => {
      setLoading(true);
      try {
        const params = categoryId ? { category: categoryId } : {};
        const { data } = await artAPI.getAll(params);
        setArts(data);
      } catch (err) {
        console.error('Feed error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchArts();
  }, [categoryId]);

  const handleLike = async (artId) => {
    if (!user) return;
    try {
      await artAPI.like(artId);
      setArts(arts.map(a => {
        if (a.id === artId) {
          return { ...a, liked: !a.liked, likes_count: a.liked ? a.likes_count - 1 : a.likes_count + 1 };
        }
        return a;
      }));
    } catch (err) {
      console.error('Like error:', err);
    }
  };

  const handleComment = async (artId) => {
    if (!user || !commentText[artId]?.trim()) return;
    try {
      await commentAPI.create({ art_id: artId, text: commentText[artId] });
      setCommentText({ ...commentText, [artId]: '' });
      const { data } = await artAPI.getAll(categoryId ? { category: categoryId } : {});
      setArts(data);
    } catch (err) {
      console.error('Comment error:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin text-4xl">🌳</div>
      </div>
    );
  }

  if (arts.length === 0) {
    return (
      <div className="text-center py-16 glass rounded-2xl">
        <span className="text-6xl">🎨</span>
        <p className="text-gray-400 mt-4 text-lg">No arts yet. Be the first to share!</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {arts.map((art) => (
        <div key={art.id} className="glass rounded-2xl overflow-hidden">
          <div className="p-4 flex items-center gap-3">
            <Link to={`/profile/${art.user_id}`} className="w-10 h-10 rounded-full bg-gradient-to-br from-tree-accent to-tree-glow flex items-center justify-center text-sm font-bold">
              {art.username?.[0]?.toUpperCase()}
            </Link>
            <div>
              <Link to={`/profile/${art.user_id}`} className="font-medium hover:text-tree-accent transition-colors">
                {art.username}
              </Link>
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <span>{art.category_icon} {art.category_name}</span>
                <span>•</span>
                <span className="px-2 py-0.5 rounded-full bg-white/10 text-xs">{art.phase}</span>
                <span>•</span>
                <span>{new Date(art.created_at).toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          <Link to={`/art/${art.id}`}>
            {art.file_type === 'video' ? (
              <video src={`/uploads/${art.file_path}`} className="w-full max-h-96 object-cover" controls />
            ) : (
              <img src={`/uploads/${art.file_path}`} alt={art.title} className="w-full max-h-96 object-cover hover:opacity-90 transition-opacity" />
            )}
          </Link>

          <div className="p-4">
            <h3 className="font-semibold text-lg">{art.title}</h3>
            {art.description && <p className="text-gray-400 text-sm mt-1">{art.description}</p>}

            <div className="flex items-center gap-4 mt-3">
              <button
                onClick={() => handleLike(art.id)}
                className={`flex items-center gap-1 text-sm transition-colors ${art.liked ? 'text-red-400' : 'text-gray-400 hover:text-red-400'}`}
              >
                {art.liked ? '❤️' : '🤍'} {art.likes_count || 0}
              </button>
              <span className="text-gray-400 text-sm">💬 {art.comments_count || 0}</span>
            </div>

            {user && (
              <div className="flex gap-2 mt-3">
                <input
                  type="text"
                  value={commentText[art.id] || ''}
                  onChange={(e) => setCommentText({ ...commentText, [art.id]: e.target.value })}
                  placeholder="Add a comment..."
                  className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-tree-accent focus:outline-none"
                  onKeyDown={(e) => e.key === 'Enter' && handleComment(art.id)}
                />
                <button
                  onClick={() => handleComment(art.id)}
                  className="text-tree-accent text-sm font-medium hover:text-purple-400"
                >
                  Post
                </button>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export default Feed;
