import{r,j as e}from"./index-B6s48E7a.js";import{i as s,j as I}from"./DifficultyBadge-CEJLNYjD.js";function b(){const[a,l]=r.useState([]),[p,o]=r.useState(!0),[u,n]=r.useState(null),[d,g]=r.useState(0),[f,x]=r.useState(0),[y,h]=r.useState(0),[k,m]=r.useState(null);r.useEffect(()=>{(async()=>{try{o(!0),n(null);const t=s.getAllReadings();l(t);const c=s.getCurrentStreak(),j=s.getLongestStreak(),H=s.getTotalDays(),M=s.getStats();g(c),x(j),h(H),m(M)}catch(t){console.error("Failed to load reading history:",t),n(t.message||"加载阅读历史失败")}finally{o(!1)}})()},[]);const v=r.useCallback(async(i=100,t=0)=>{try{o(!0),n(null);const c=s.getAllReadings(i,t);return l(c),c}catch(c){return console.error("Failed to fetch readings:",c),n(c.message||"获取历史记录失败"),[]}finally{o(!1)}},[]),N=r.useCallback(async i=>{try{return n(null),s.getReadingByDate(i)}catch(t){return console.error("Failed to fetch reading by date:",t),n(t.message||"获取指定日期记录失败"),[]}},[]),S=r.useCallback(async i=>{try{n(null);const t=s.deleteReading(i);return t&&(l(c=>c.filter(j=>j.id!==i)),g(s.getCurrentStreak()),x(s.getLongestStreak()),h(s.getTotalDays()),m(s.getStats())),t}catch(t){return console.error("Failed to delete reading:",t),n(t.message||"删除记录失败"),null}},[]),w=r.useCallback(()=>{try{const i=s.getCurrentStreak(),t=s.getLongestStreak(),c=s.getTotalDays();g(i),x(t),h(c)}catch(i){console.error("Failed to refresh streak:",i),n(i.message||"刷新连续打卡数据失败")}},[]),D=r.useCallback(async()=>{try{n(null);const i=s.clearAllReadings();return l([]),g(0),x(0),h(0),m(s.getStats()),i}catch(i){return console.error("Failed to clear all readings:",i),n(i.message||"清空所有记录失败"),null}},[]),R=r.useCallback(async i=>{try{n(null);const t=s.saveReading(i);return l(c=>[t,...c]),g(s.getCurrentStreak()),x(s.getLongestStreak()),h(s.getTotalDays()),m(s.getStats()),t}catch(t){return console.error("Failed to save reading:",t),n(t.message||"保存记录失败"),null}},[]),C=r.useCallback(()=>s.getStats(),[]),z=r.useCallback((i=100,t=0)=>s.getAllSessions(i,t),[]),L=r.useCallback(()=>a.length>0,[a.length]),F=r.useCallback(()=>a.length,[a.length]),E=r.useCallback(()=>s.exportData(),[]),T=r.useCallback(i=>a.find(t=>t.id===i),[a]),A=r.useCallback(async i=>{try{o(!0),n(null);const t=s.importData(i);if(t){const c=s.getAllReadings();l(c),g(s.getCurrentStreak()),x(s.getLongestStreak()),h(s.getTotalDays()),m(s.getStats())}else throw new Error("导入数据失败");return t}catch(t){return console.error("Failed to import data:",t),n(t.message||"导入数据失败"),!1}finally{o(!1)}},[]);return{readings:a,isLoading:p,error:u,currentStreak:d,longestStreak:f,totalDays:y,stats:k,fetchReadings:v,fetchReadingByDate:N,deleteReading:S,refreshStreak:w,clearAll:D,saveReading:R,getStats:C,getSessions:z,hasReadings:L,getReadingCount:F,exportData:E,importData:A,getReadingDetail:T}}const Y=()=>{const{stats:a}=b();return e.jsxs("div",{className:"streak-display",children:[e.jsxs("div",{className:"streak-card",children:[e.jsx("div",{className:"streak-icon",children:"🔥"}),e.jsxs("div",{className:"streak-info",children:[e.jsx("div",{className:"streak-label",children:"当前连续打卡"}),e.jsx("div",{className:"streak-value",children:a.currentStreak}),e.jsx("div",{className:"streak-unit",children:"天"})]})]}),e.jsxs("div",{className:"streak-card",children:[e.jsx("div",{className:"streak-icon",children:"🏆"}),e.jsxs("div",{className:"streak-info",children:[e.jsx("div",{className:"streak-label",children:"最长连续打卡"}),e.jsx("div",{className:"streak-value",children:a.longestStreak}),e.jsx("div",{className:"streak-unit",children:"天"})]})]}),e.jsxs("div",{className:"streak-card",children:[e.jsx("div",{className:"streak-icon",children:"📚"}),e.jsxs("div",{className:"streak-info",children:[e.jsx("div",{className:"streak-label",children:"总阅读天数"}),e.jsx("div",{className:"streak-value",children:a.totalDays}),e.jsx("div",{className:"streak-unit",children:"天"})]})]}),e.jsx("style",{jsx:!0,children:`
        .streak-display {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 16px;
          margin-bottom: 24px;
        }

        .streak-card {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border-radius: 12px;
          padding: 20px;
          display: flex;
          align-items: center;
          gap: 16px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          transition: transform 0.2s ease;
        }

        .streak-card:hover {
          transform: translateY(-2px);
        }

        .streak-icon {
          font-size: 32px;
        }

        .streak-info {
          flex: 1;
        }

        .streak-label {
          color: rgba(255, 255, 255, 0.9);
          font-size: 14px;
          margin-bottom: 4px;
        }

        .streak-value {
          color: white;
          font-size: 28px;
          font-weight: bold;
        }

        .streak-unit {
          color: rgba(255, 255, 255, 0.8);
          font-size: 14px;
        }

        @media (max-width: 768px) {
          .streak-display {
            grid-template-columns: 1fr;
          }
        }
      `})]})},$=({record:a,onClick:l})=>{const{deleteReadingRecord:p}=b(),[o,u]=r.useState(!1),[n,d]=r.useState(!1),g=new Date(a.timestamp).toLocaleString("zh-CN",{month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"}),f=()=>{d(!0),setTimeout(()=>{p(a.id)},300)},x=()=>{u(!o)};return e.jsxs("div",{className:"history-item",onClick:l,children:[e.jsxs("div",{className:"history-item-header",children:[e.jsxs("div",{className:"history-item-date",children:[e.jsx("div",{className:"date-icon",children:"📅"}),e.jsx("span",{children:g})]}),e.jsxs("div",{className:"history-item-actions",children:[e.jsx("button",{className:"expand-button",onClick:x,title:o?"收起":"展开",children:o?"▼":"▶"}),e.jsx("button",{className:"delete-button",onClick:f,disabled:n,title:"删除",children:"🗑️"})]})]}),e.jsxs("div",{className:"history-item-content",children:[e.jsxs("div",{className:"article-info",children:[e.jsx("h3",{className:"article-title",children:a.articleTitle}),e.jsxs("div",{className:"article-meta",children:[e.jsx(I,{difficulty:a.difficulty}),a.difficultyFeedback&&e.jsxs("div",{className:"difficulty-feedback",children:[e.jsx("span",{className:"feedback-label",children:"反馈: "}),e.jsx("span",{className:"feedback-value",children:a.difficultyFeedback==="too-easy"?"太简单":a.difficultyFeedback==="just-right"?"难度适中":"太难"})]})]})]}),o&&e.jsxs("div",{className:"article-content",children:[e.jsxs("div",{className:"content-preview",children:[e.jsx("h4",{children:"文章内容预览:"}),e.jsx("p",{children:a.articleContent})]}),a.feedback&&e.jsxs("div",{className:"user-feedback",children:[e.jsx("h4",{children:"我的反馈:"}),e.jsx("p",{children:a.feedback})]})]})]}),e.jsx("style",{jsx:!0,children:`
        .history-item {
          background: white;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 16px;
          margin-bottom: 12px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
          transition: all 0.2s ease;
        }

        .history-item:hover {
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        .history-item-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }

        .history-item-date {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #666;
          font-size: 14px;
        }

        .date-icon {
          font-size: 16px;
        }

        .history-item-actions {
          display: flex;
          gap: 8px;
        }

        .expand-button,
        .delete-button {
          background: none;
          border: none;
          cursor: pointer;
          padding: 4px 8px;
          border-radius: 4px;
          transition: background-color 0.2s ease;
          font-size: 16px;
        }

        .expand-button:hover {
          background-color: #f0f0f0;
        }

        .delete-button:hover {
          background-color: #ffebee;
          color: #d32f2f;
        }

        .delete-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .history-item-content {
          border-top: 1px solid #f0f0f0;
          padding-top: 12px;
        }

        .article-info {
          margin-bottom: 12px;
        }

        .article-title {
          font-size: 18px;
          font-weight: 600;
          color: #333;
          margin-bottom: 8px;
          line-height: 1.4;
        }

        .article-meta {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }

        .difficulty-feedback {
          display: flex;
          align-items: center;
          gap: 4px;
          color: #666;
          font-size: 14px;
        }

        .feedback-label {
          color: #999;
        }

        .feedback-value {
          color: #667eea;
          font-weight: 500;
        }

        .article-content {
          margin-top: 12px;
          padding: 12px;
          background: #f8f9fa;
          border-radius: 6px;
          animation: slideDown 0.3s ease;
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .content-preview h4,
        .user-feedback h4 {
          font-size: 14px;
          color: #666;
          margin-bottom: 8px;
          font-weight: 600;
        }

        .content-preview p,
        .user-feedback p {
          font-size: 14px;
          color: #555;
          line-height: 1.6;
          margin: 0;
        }

        .user-feedback {
          margin-top: 12px;
          padding-top: 12px;
          border-top: 1px solid #e0e0e0;
        }

        @media (max-width: 768px) {
          .history-item {
            padding: 12px;
          }

          .article-title {
            font-size: 16px;
          }

          .article-meta {
            flex-direction: column;
            align-items: flex-start;
            gap: 8px;
          }
        }
      `})]})},B=({onReadingClick:a})=>{const{readingHistory:l,isLoading:p,error:o,loadMoreRecords:u}=b(),[n,d]=r.useState([]),[g,f]=r.useState(!0),[x,y]=r.useState(!1),h=10;r.useEffect(()=>{l.length>0&&(d(l.slice(0,h)),f(l.length>h))},[l]);const k=async()=>{x||!g||(y(!0),await u(h),y(!1))};return p&&n.length===0?e.jsxs("div",{className:"history-list loading",children:[e.jsx("div",{className:"loading-spinner",children:"⏳"}),e.jsx("p",{children:"加载历史记录..."})]}):o&&n.length===0?e.jsxs("div",{className:"history-list error",children:[e.jsx("div",{className:"error-icon",children:"⚠️"}),e.jsxs("p",{children:["加载失败: ",o]})]}):l.length===0?e.jsxs("div",{className:"history-list empty",children:[e.jsx("div",{className:"empty-icon",children:"📖"}),e.jsx("p",{children:"暂无阅读记录"}),e.jsx("p",{className:"empty-subtitle",children:"开始你的第一次英语晨读吧！"})]}):e.jsxs("div",{className:"history-list",children:[e.jsx("div",{className:"history-list-content",children:n.map(m=>e.jsx($,{record:m,onClick:()=>a&&a(m.id)},m.id))}),g&&e.jsx("div",{className:"load-more-container",children:e.jsx("button",{className:"load-more-button",onClick:k,disabled:x,children:x?e.jsx("span",{className:"loading-text",children:"加载中..."}):e.jsx("span",{className:"load-more-text",children:"加载更多记录"})})}),!g&&n.length>0&&e.jsx("div",{className:"no-more-records",children:e.jsxs("p",{children:["已显示全部 ",l.length," 条记录"]})}),e.jsx("style",{jsx:!0,children:`
        .history-list {
          min-height: 300px;
          padding: 20px;
        }

        .history-list.loading,
        .history-list.error,
        .history-list.empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 60px 20px;
          color: #666;
        }

        .loading-spinner {
          font-size: 48px;
          margin-bottom: 16px;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .error-icon,
        .empty-icon {
          font-size: 48px;
          margin-bottom: 16px;
        }

        .history-list-content {
          margin-bottom: 24px;
        }

        .load-more-container {
          display: flex;
          justify-content: center;
          padding: 20px;
        }

        .load-more-button {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          padding: 12px 32px;
          border-radius: 25px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
        }

        .load-more-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
        }

        .load-more-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        .loading-text {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .no-more-records {
          text-align: center;
          padding: 20px;
          color: #999;
          font-size: 14px;
        }

        @media (max-width: 768px) {
          .history-list {
            padding: 10px;
          }

          .history-list.loading,
          .history-list.error,
          .history-list.empty {
            padding: 40px 10px;
          }

          .load-more-button {
            padding: 10px 24px;
            font-size: 14px;
          }
        }
      `})]})};function G(){const{readings:a,isLoading:l,error:p,getReadingDetail:o}=b(),u=n=>{const d=o(n);d&&(console.log("Reading detail:",d),alert(`查看阅读详情:

标题: ${d.title}
难度: ${d.difficulty}
日期: ${new Date(d.date).toLocaleDateString()}

内容预览: ${d.content.substring(0,100)}...`))};return e.jsxs("div",{className:"history-page",children:[e.jsx("h1",{children:"阅读历史"}),e.jsx(Y,{}),l&&e.jsx("div",{className:"loading",children:"加载中..."}),p&&e.jsxs("div",{className:"error",children:["错误: ",p]}),!l&&!p&&e.jsx(B,{history:a,onReadingClick:u}),!l&&!p&&a.length===0&&e.jsxs("div",{className:"empty-state",children:[e.jsx("p",{children:"还没有阅读历史记录"}),e.jsx("p",{children:"开始你的第一次英语晨读吧！"})]})]})}export{G as default};
