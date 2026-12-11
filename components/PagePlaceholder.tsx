type Props = {
  kicker: string;
  title: string;
  /** Bracketed placeholder shown in the empty panel, e.g. "[SCHEDULE]". */
  placeholder: string;
};

/** A page with a title and an empty panel, for sections without content yet. */
export default function PagePlaceholder({ kicker, title, placeholder }: Props) {
  return (
    <div className="container page">
      <header className="page-header">
        <p className="kicker">{kicker}</p>
        <h1 className="page-title">{title}</h1>
      </header>
      <div className="empty-state">
        <p className="label">STATUS // NO DATA</p>
        <p className="empty-state__text">{placeholder}</p>
      </div>
    </div>
  );
}
