import React from 'react';

const ArticleViewer = ({ article }) => {
  if (!article) {
    return null;
  }

  return (
    <div className="article-viewer">
      <h1 className="article-title">{article.title}</h1>
      <div
        className="article-content"
        dangerouslySetInnerHTML={{ __html: article.content }}
      />
    </div>
  );
};

export default ArticleViewer;
