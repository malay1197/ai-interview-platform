import React from 'react';
import Sidebar from './Sidebar';

export default function Layout({ children }) {
  return (
    <div className="flex min-h-screen" style={{ background: 'var(--surface)' }}>
      <Sidebar />
      <main className="flex-1 overflow-auto md:pt-0 pt-14">
        <div className="max-w-6xl mx-auto px-4 md:px-6 py-6">
          {children}
        </div>
      </main>
    </div>
  );
}
