import React from 'react';

const Translation = ({ translation }) => {
  if (!translation) {
    return null;
  }

  return (
    <div className="translation">
      <h2>中文翻译</h2>
      <div
        className="translation-content"
        dangerouslySetInnerHTML={{ __html: translation }}
      />
    </div>
  );
};

export default Translation;
