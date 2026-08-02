// Two-tone "WaypointBKK" wordmark — "Waypoint" in ink, "BKK" in the brand accent.
// Replaces the prototype's runtime string-splitting hack (styleBrandMarks()) with a
// real component.
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`font-display font-semibold ${className}`}>
      <span className="text-ink">Waypoint</span>
      <span className="text-brand">BKK</span>
    </span>
  );
}
