import { useState, createContext, useContext } from 'react';

const UploadContext = createContext();

export function UploadProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [preselectedCategory, setPreselectedCategory] = useState(null);

  const openUpload = (categoryId = null) => {
    setPreselectedCategory(categoryId);
    setIsOpen(true);
  };

  const closeUpload = () => {
    setIsOpen(false);
    setPreselectedCategory(null);
  };

  return (
    <UploadContext.Provider value={{ isOpen, preselectedCategory, openUpload, closeUpload }}>
      {children}
    </UploadContext.Provider>
  );
}

export function useUpload() {
  return useContext(UploadContext);
}
