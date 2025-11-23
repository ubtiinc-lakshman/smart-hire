// src/layout/main.tsx
import React from 'react';
import { Outlet } from 'react-router-dom';

const Main: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <div className="flex-1">
        <Outlet /> {/* This will render Home, Login, etc. */}
      </div>

      {/* footer: match app background so no white band shows under pages */}
      <footer className="flex justify-center py-4 bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700">
        {/* optional footer content */}
      </footer>
    </div>
  );
};

export default Main;
