export default function Section({ kicker, title, hint, right, children }) {
  return (
    <div className="card">
      <div className="sectionTop">
        <div>
          {kicker ? <div className="kicker">{kicker}</div> : null}
          <div className="sectionTitle">{title}</div>
          {hint ? <div className="hint">{hint}</div> : null}
        </div>
        {right ? <div className="right">{right}</div> : null}
      </div>
      {children}
    </div>
  );
}
