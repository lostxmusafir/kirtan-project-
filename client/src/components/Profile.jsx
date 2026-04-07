import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { userAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

function Profile() {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [arts, setArts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState(false);
  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const profileRes = await userAPI.getProfile(id);
        setProfile(profileRes.data);
        setBio(profileRes.data.bio || '');

        const artsRes = await userAPI.getUserArts(id);
        setArts(artsRes.data);

        if (currentUser && currentUser.id !== id) {
          const followRes = await userAPI.checkFollowing(id);
          setFollowing(followRes.data.following);
        }
      } catch (err) {
        console.error('Profile error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, currentUser]);

  const handleFollow = async () => {
    try {
      const res = await userAPI.follow(id);
      setFollowing(res.data.following);
      setProfile(prev => ({
        ...prev,
        followerCount: res.data.following ? prev.followerCount + 1 : prev.followerCount - 1
      }));
    } catch (err) {
      console.error('Follow error:', err);
    }
  };

  const handleSaveBio = async () => {
    try {
      await userAPI.updateProfile({ bio });
      setProfile(prev => ({ ...prev, bio }));
      setEditing(false);
    } catch (err) {
      console.error('Update bio error:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-16">
        <div className="animate-spin text-6xl">🌳</div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-16">
        <p className="text-gray-400 text-xl">Profile not found</p>
      </div>
    );
  }

  const isOwnProfile = currentUser?.id === id;

  return (
    <div className="min-h-screen pt-20 px-4 pb-12">
      <div className="max-w-4xl mx-auto">
        <div className="glass rounded-2xl p-6 mb-6 glow-border">
          <div className="flex items-start gap-6">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-tree-accent to-tree-glow flex items-center justify-center text-3xl font-bold flex-shrink-0">
              {profile.username[0].toUpperCase()}
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-4 flex-wrap">
                <h1 className="text-2xl font-bold">{profile.username}</h1>
                {!isOwnProfile && currentUser && (
                  <button
                    onClick={handleFollow}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${following ? 'bg-white/10 text-white' : 'bg-tree-accent hover:bg-purple-600 text-white'}`}
                  >
                    {following ? 'Following' : 'Follow'}
                  </button>
                )}
              </div>

              {editing ? (
                <div className="mt-3 flex gap-2">
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-tree-accent focus:outline-none resize-none"
                    rows={2}
                  />
                  <div className="flex flex-col gap-2">
                    <button onClick={handleSaveBio} className="text-tree-accent text-sm font-medium">Save</button>
                    <button onClick={() => { setEditing(false); setBio(profile.bio); }} className="text-gray-400 text-sm">Cancel</button>
                  </div>
                </div>
              ) : (
                <div className="mt-2">
                  <p className="text-gray-300 text-sm">{profile.bio || 'No bio yet ✍️'}</p>
                  {isOwnProfile && (
                    <button onClick={() => setEditing(true)} className="text-tree-accent text-xs mt-1 hover:text-purple-400">Edit bio</button>
                  )}
                </div>
              )}

              <div className="flex gap-6 mt-4 text-sm">
                <div><span className="font-bold">{profile.artCount}</span> <span className="text-gray-400">Arts</span></div>
                <div><span className="font-bold">{profile.followerCount}</span> <span className="text-gray-400">Followers</span></div>
                <div><span className="font-bold">{profile.followingCount}</span> <span className="text-gray-400">Following</span></div>
              </div>
            </div>
          </div>
        </div>

        <h2 className="text-xl font-bold mb-4">🎨 Artworks</h2>

        {arts.length === 0 ? (
          <div className="text-center py-16 glass rounded-2xl">
            <span className="text-6xl">🎨</span>
            <p className="text-gray-400 mt-4 text-lg">No artworks yet</p>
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
                </div>
                <div className="p-3">
                  <h3 className="font-medium truncate">{art.title}</h3>
                  <div className="flex items-center gap-2 mt-1 text-xs text-gray-400">
                    <span>{art.category_icon} {art.category_name}</span>
                    <span>•</span>
                    <span>❤️ {art.likes_count || 0}</span>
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

export default Profile;
