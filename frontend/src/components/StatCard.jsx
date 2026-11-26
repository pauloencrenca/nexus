export default function StatCard({ label, value }) {
  return (
    <div className="card stat">
      <span className="label">{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
