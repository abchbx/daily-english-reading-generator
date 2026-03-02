import React, { useState } from 'react';

const VocabularyList = ({ vocabulary }) => {
  const [isExpanded, setIsExpanded] = useState(true);

  if (!vocabulary || vocabulary.length === 0) {
    return null;
  }

  return (
    <div className="vocabulary-list">
      <div className="vocabulary-header" onClick={() => setIsExpanded(!isExpanded)}>
        <h2>词汇表</h2>
        <span className="toggle-icon">{isExpanded ? '▼' : '▶'}</span>
      </div>
      {isExpanded && (
        <div className="vocabulary-content">
          <ul>
            {vocabulary.map((item, index) => (
              <li key={index} className="vocabulary-item">
                <div className="word">{item.word}</div>
                <div className="definition">{item.definition}</div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default VocabularyList;
