const MEDALS = ["🥇", "🥈", "🥉"];

export default function Leaderboard({ entries }) {
  if (!entries || entries.length === 0) return null;

  return (
    <div>
      {entries.map((e) => (
        <div key={e.userId} className="leaderboard-item">
          <span className="leaderboard-rank">
            {e.rank <= 3 ? MEDALS[e.rank - 1] : e.rank}
          </span>
          <div className="avatar" style={{ width: 28, height: 28,
            fontSize: 11 }}>
            {e.name[0].toUpperCase()}
          </div>
          <span className="leaderboard-name">{e.name}</span>
          <div style={{ textAlign: "right" }}>
            <div className="leaderboard-score">{e.score}/{e.total}</div>
            <div className="leaderboard-time">{e.timeTaken}s</div>
          </div>
        </div>
      ))}
    </div>
  );
}