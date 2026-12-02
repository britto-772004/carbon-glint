import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { DocsPage } from '../components/docs/DocsPage';
import { DOCS_SECTIONS } from '../components/docs/docsContent';

export function DocsContainer() {
  const { section = 'overview' } = useParams();
  const navigate = useNavigate();
  const [copied, setCopied] = useState<string>();
  return (
    <DocsPage
      sections={DOCS_SECTIONS}
      activeId={section}
      copied={copied}
      onSelect={(id) => void navigate(`/docs/${id}`)}
      onCopy={(code) => void navigator.clipboard?.writeText(code).then(() => setCopied(code))}
    />
  );
}
