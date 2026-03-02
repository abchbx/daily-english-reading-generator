import React from 'react';

const GrammarSection = ({ grammar }) => {
  if (!grammar) {
    return null;
  }

  return (
    <div className="grammar-section">
      <h2>语法解析</h2>
      <div
        className="grammar-content"
        dangerouslySetInnerHTML={{ __html: grammar }}
      />
    </div>
  );
};

export default GrammarSection;
