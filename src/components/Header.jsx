export default function Header({ meta }) {
  return (
    <div className="card hero">
      <div className="title">Climate Signals</div>
      <div className="subtitle">
        A small interactive data story: how CO₂ emissions changed since 1960, how today compares across major emitters,
        and what fuels dominate.
      </div>
      <div className="meta">
        Data: {meta.source_name} · Source link in README
      </div>
    </div>
  );
}
