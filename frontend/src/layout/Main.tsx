// src/layout/main.tsx
import React from 'react';
import { Outlet } from 'react-router-dom';

const Main: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      {/* <div className="flex-1"> */}
        <Outlet /> {/* This will render Home, Login, etc. */}
      {/* </div> */}
      
    </div>
  );
};

export default Main;
