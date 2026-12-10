export default function Loading() {
  return (
    <div className="shell interior" aria-busy="true">
      <p role="status">Loading the archive…</p>
      <div className="card-grid skeletons">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} />
        ))}
      </div>
    </div>
  );
}
