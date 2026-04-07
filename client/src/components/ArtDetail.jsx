import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { artAPI, commentAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

function ArtDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [art, setArt] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [liked, setLiked] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const artRes = await artAPI.getOne(id);
        setArt(artRes.data);

        const commentsRes = await commentAPI.getByArt(id);
        setComments(commentsRes.data);

        if (user) {
          const likedRes = await artAPI.checkLiked(id);
          setLiked(likedRes.data.liked);
        }
      } catch (err) {
        console.error('Art detail error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, user]);

  const handleLike = async () => {
    if (!user) return;
    try {
      await artAPI.like(id);
      setLiked(!liked);
      setArt(prev => ({
        ...prev,
        likes_count: liked ? prev.likes_count - 1 : prev.likes_count + 1
      }));
    } catch (err) {
      console.error('Like error:', err);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!user || !commentText.trim()) return;
    try {
      const res = await commentAPI.create({ art_id: id, text: commentText });
      setComments([res.data, ...comments]);
      setCommentText('');
    } catch (err) {
      console.error('Comment error:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-16">
        <div className="animate-spin text-6xl">🌳</div>
      </div>
    );
  }

  if (!art) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-16">
        <p className="text-gray-400 text-xl">Art not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 px-4 pb-12">
      <div className="max-w-3xl mx-auto">
        <div className="glass rounded-2xl overflow-hidden glow-border">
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
              </div>
            </div>
          </div>

          {art.file_type === 'video' ? (
            <video src={`/uploads/${art.file_path}`} className="w-full max-h-[60vh] object-cover" controls />
          ) : (
            <img src={`/uploads/${art.file_path}`} alt={art.title} className="w-full max-h-[60vh] object-cover" />
          )}

          <div className="p-4">
            <h1 className="text-2xl font-bold">{art.title}</h1>
            {art.description && <p className="text-gray-300 mt-2">{art.description}</p>}

            <div className="flex items-center gap-4 mt-4">
              <button
                onClick={handleLike}
                className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${liked ? 'bg-red-500/20 text-red-400' : 'bg-white/5 text-gray-400 hover:bg-red-500/10 hover:text-red-400'}`}
              >
                {liked ? '❤️' : '🤍'} {art.likes_count || 0}
              </button>
              <span className="text-gray-400 text-sm">💬 {comments.length} comments</span>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <h3 className="text-lg font-bold mb-4">Comments ({comments.length})</h3>

          {user && (
            <form onSubmit={handleComment} className="flex gap-2 mb-6">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add a comment..."
                className="flex-1 bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-tree-accent focus:outline-none"
              />
              <button
                type="submit"
                className="bg-tree-accent hover:bg-purple-600 text-white px-6 py-3 rounded-lg font-medium transition-all"
              >
                Post
              </button>
            </form>
          )}

          <div className="space-y-3">
            {comments.map(comment => (
              <div key={comment.id} className="glass rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Link to={`/profile/${comment.user_id}`} className="w-8 h-8 rounded-full bg-gradient-to-br from-tree-accent to-tree-glow flex items-center justify-center text-xs font-bold">
                    {comment.username?.[0]?.toUpperCase()}
                  </Link>
                  <Link to={`/profile/${comment.user_id}`} className="text-sm font-medium hover:text-tree-accent transition-colors">
                    {comment.username}
                  </Link>
                  <span className="text-xs text-gray-500">{new Date(comment.created_at).toLocaleDateString()}</span>
                </div>
                <p className="text-gray-300 text-sm ml-10">{comment.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ArtDetail;
