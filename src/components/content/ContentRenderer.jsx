import React from 'react';
import ArticleViewer from './ArticleViewer';
import VocabularyList from './VocabularyList';
import GrammarSection from './GrammarSection';
import Translation from './Translation';
import ExerciseSection from './ExerciseSection';

const ContentRenderer = ({ content, modules = {} }) => {
  if (!content) {
    return null;
  }

  return (
    <div className="content-renderer">
      {modules.article !== false && <ArticleViewer article={content.article} />}
      {modules.vocabulary !== false && <VocabularyList vocabulary={content.vocabulary} />}
      {modules.grammar !== false && <GrammarSection grammar={content.grammar} />}
      {modules.translation !== false && <Translation translation={content.translation} />}
      {modules.exercises !== false && <ExerciseSection exercises={content.exercises} />}
    </div>
  );
};

export default ContentRenderer;
