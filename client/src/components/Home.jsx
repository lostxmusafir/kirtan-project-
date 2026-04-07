import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Feed from './Feed';
import { categoryAPI } from '../services/api';

function Home() {
  const { user } = useAuth();
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    categoryAPI.getAll().then(({ data }) => setCategories(data)).catch(() => { });
  }, []);

  return (
    <div className="pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4">

        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-extrabold mb-4 bg-gradient-to-r from-purple-400 via-pink-500 to-orange-400 bg-clip-text text-transparent">
            Artist Tree 🌳
          </h1>
          <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-8">
            {user ? `Welcome back, ${user.username}! Find your creative zone.` : 'Grow your art. Connect with creators. Share your world.'}
          </p>
        </div>

        {/* Categories Grid - Bento Style */}
        <div className="mb-20">
          <h2 className="text-2xl font-bold mb-8 text-center">Browse Categories</h2>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {categories.map((cat, index) => (
              <Link
                key={cat.id}
                to={`/zone/${cat.id}`}
                className="group p-6 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all duration-300 hover:scale-[1.02] hover:-translate-y-1"
                style={{
                  transitionDelay: `${index * 25}ms`,
                  borderColor: `${cat.color_3d}50`,
                  boxShadow: `0 0 30px ${cat.color_3d}10`
                }}
              >
                <span className="text-4xl block mb-3">{cat.icon}</span>
                <h3 className="font-semibold text-lg">{cat.name}</h3>
                <p className="text-sm text-gray-400 mt-1">Explore works</p>
              </Link>
            ))}
          </div>
        </div>

        {/* Art Feed */}
        <div>
          <h2 className="text-2xl font-bold mb-8">Latest Works</h2>
          <Feed />
        </div>

      </div>
    </div>
  );
}

export default Home;