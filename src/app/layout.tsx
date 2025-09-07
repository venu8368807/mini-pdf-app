export const metadata = {
  title: 'Mini PDF Q&A',
  description: 'Ask questions about your PDF',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial' }}>
        <div style={{ maxWidth: 860, margin: '0 auto', padding: 24 }}>
          <h1 style={{ fontSize: 28, fontWeight: 700 }}>Mini PDF Q&A</h1>
          {children}
        </div>
      </body>
    </html>
  );
}


