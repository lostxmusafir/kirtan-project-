import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { UploadProvider } from './context/UploadContext';
import Navbar from './components/Navbar';
import Home from './components/Home';
import Auth from './components/Auth';
import Zone from './components/Zone';
import Profile from './components/Profile';
import ArtDetail from './components/ArtDetail';
import UploadModal from './components/UploadModal';

function App() {
  return (
    <AuthProvider>
      <UploadProvider>
        <BrowserRouter>
          <div className="min-h-screen bg-tree-dark">
            <Navbar />
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/zone/:categoryId" element={<Zone />} />
              <Route path="/art/:id" element={<ArtDetail />} />
              <Route path="/profile/:id" element={<Profile />} />
            </Routes>
            <UploadModal />
          </div>
        </BrowserRouter>
      </UploadProvider>
    </AuthProvider>
  );
}

export default App;
