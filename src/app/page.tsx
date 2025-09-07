'use client';

import { useState } from 'react';

export default function HomePage() {
  const [documentId, setDocumentId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [chunks, setChunks] = useState<number | null>(null);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [loadingAnswer, setLoadingAnswer] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    setAnswer('');
    try {
      const form = new FormData();
      form.append('file', file);
      if (documentId) form.append('documentId', documentId);
      const res = await fetch('/api/upload', { method: 'POST', body: form });
      const ct = res.headers.get('content-type') || '';
      const payload = ct.includes('application/json') ? await res.json() : { error: await res.text() };
      if (!res.ok) throw new Error((payload as any).error || 'Upload failed');
      setDocumentId((payload as any).documentId);
      setChunks((payload as any).chunks);
    } catch (err: any) {
      setError(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const ask = async () => {
    if (!question.trim()) return;
    setError(null);
    setLoadingAnswer(true);
    setAnswer('');
    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, documentId }),
      });
      const ct = res.headers.get('content-type') || '';
      const payload = ct.includes('application/json') ? await res.json() : { error: await res.text() };
      if (!res.ok) throw new Error((payload as any).error || 'Ask failed');
      setAnswer((payload as any).answer);
    } catch (err: any) {
      setError(err.message || 'Ask failed');
    } finally {
      setLoadingAnswer(false);
    }
  };

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'grid', gap: 8 }}>
        <label style={{ fontWeight: 600 }}>Upload PDF</label>
        <input type="file" accept="application/pdf" onChange={onUpload} disabled={uploading} />
        {uploading && <span>Processing PDF...</span>}
        {documentId && (
          <div style={{ fontSize: 12, color: '#555' }}>
            Document ID: <code>{documentId}</code> {chunks !== null ? `(chunks: ${chunks})` : ''}
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gap: 8 }}>
        <label style={{ fontWeight: 600 }}>Ask a question</label>
        <textarea
          rows={3}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="What does the document say about ...?"
        />
        <div>
          <button onClick={ask} disabled={loadingAnswer || !documentId}>
            {loadingAnswer ? 'Answering...' : 'Ask'}
          </button>
        </div>
      </div>

      {error && <div style={{ color: 'crimson' }}>{error}</div>}
      {answer && (
        <div style={{ whiteSpace: 'pre-wrap', background: '#f9fafb', padding: 12, borderRadius: 8 }}>
          {answer}
        </div>
      )}
    </div>
  );
}


