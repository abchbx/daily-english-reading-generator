import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import './App.css';

// 懒加载页面组件以实现代码分割
const TodayReading = lazy(() => import('./pages/TodayReading'));
const HistoryPage = lazy(() => import('./pages/HistoryPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));

function App() {
  return (
    <Router>
      <Layout>
        <Suspense fallback={
          <div className="loading-state">
            <div className="spinner"></div>
            <p>正在加载...</p>
          </div>
        }>
          <Routes>
            <Route path="/" element={<TodayReading />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </Suspense>
      </Layout>
    </Router>
  );
}

export default App;
