import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import './App.css';

// 临时页面组件
const TodayPage = () => <div className="page-content">今日阅读页面</div>;
const HistoryPage = () => <div className="page-content">历史记录页面</div>;
const SettingsPage = () => <div className="page-content">设置页面</div>;

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<TodayPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
