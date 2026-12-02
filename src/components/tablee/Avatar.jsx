export default function Avatar({ person, size = 28, ring = false, label }) {
  return (
    <span
      className={`avatar ${ring ? "avatar--ring" : ""}`}
      style={{ background: person.color, width: size, height: size, fontSize: size * 0.45 }}
      role="img"
      aria-label={label ?? person.name}
      title={person.name}
    >
      {person.name.charAt(0).toUpperCase()}
    </span>
  );
}

export function AvatarStack({ people, size = 22 }) {
  return (
    <span className="avatar-stack">
      {people.map((p) => (
        <Avatar key={p.id} person={p} size={size} ring />
      ))}
    </span>
  );
}
