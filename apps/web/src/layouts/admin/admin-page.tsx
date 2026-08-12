export function AdminPage({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <section className="admin-page">
      <div className="admin-page__heading">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <div className="admin-placeholder">
        <span>Em preparação</span>
        <h2>{title}</h2>
        <p>Esta área já faz parte da navegação administrativa e está pronta para receber suas funcionalidades.</p>
      </div>
    </section>
  );
}
