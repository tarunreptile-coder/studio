import React from 'react';

type MarkdownRendererProps = {
  content: string;
};

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  if (!content) return null;

  const elements: React.ReactNode[] = [];
  const lines = content.split('\n');

  let listItems: string[] = [];

  const flushList = (key: string) => {
    if (listItems.length > 0) {
      elements.push(
        <ul key={key} className="list-disc pl-5 space-y-2 my-4">
          {listItems.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      );
      listItems = [];
    }
  };

  lines.forEach((line, i) => {
    const key = `line-${i}`;

    if (line.trim().startsWith('## ')) {
      flushList(key + '-ul');
      elements.push(<h2 key={key} className="text-2xl font-semibold mt-6 mb-3 font-headline">{line.substring(3)}</h2>);
    } else if (line.trim().startsWith('* ') || line.trim().startsWith('- ') || line.trim().match(/^\d+\. /)) {
      listItems.push(line.replace(/^(\* |- |\d+\. )/, ''));
    } else if (line.trim() === '') {
      flushList(key + '-ul');
      // A blank line can be a separator, we don't render it directly but it breaks lists/paragraphs.
    } else {
      flushList(key + '-ul');
      elements.push(<p key={key} className="mb-4">{line}</p>);
    }
  });

  flushList('final-ul');

  return <>{elements}</>;
};
