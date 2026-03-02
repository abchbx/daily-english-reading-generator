import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import TodayReading from './pages/TodayReading';
import { HistoryPage } from './pages/HistoryPage';
import './App.css';

// 临时页面组件
const SettingsPage = () => <div className="page-content">设置页面</div>;

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<TodayReading />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
