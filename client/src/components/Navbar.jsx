import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useUpload } from '../context/UploadContext';
import { useState } from 'react';

function Navbar() {
  const { user, logout } = useAuth();
  const { openUpload } = useUpload();
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold">
          <span className="text-3xl">🌳</span>
          <span className="glow-text text-tree-accent">Artist Tree</span>
        </Link>

        <div className="flex items-center gap-4">
          {user ? (
            <>
              <button
                onClick={() => openUpload()}
                className="bg-tree-accent hover:bg-purple-600 text-white px-4 py-2 rounded-full text-sm font-medium transition-all hover:scale-105"
              >
                + Upload Art
              </button>
              <div className="relative">
                <button
                  onClick={() => setShowMenu(!showMenu)}
                  className="w-9 h-9 rounded-full bg-gradient-to-br from-tree-accent to-tree-glow flex items-center justify-center text-sm font-bold"
                >
                  {user.username[0].toUpperCase()}
                </button>
                {showMenu && (
                  <div className="absolute right-0 top-12 w-48 glass rounded-xl py-2">
                    <Link
                      to={`/profile/${user.id}`}
                      onClick={() => setShowMenu(false)}
                      className="block px-4 py-2 hover:bg-white/10 text-sm"
                    >
                      👤 My Profile
                    </Link>
                    <button
                      onClick={() => { setShowMenu(false); handleLogout(); }}
                      className="block w-full text-left px-4 py-2 hover:bg-white/10 text-sm text-red-400"
                    >
                      🚪 Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <Link
              to="/auth"
              className="bg-tree-accent hover:bg-purple-600 text-white px-4 py-2 rounded-full text-sm font-medium transition-all"
            >
              Join Tree
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
