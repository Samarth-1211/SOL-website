/**
 * Text that rolls upward on hover of the nearest `.group` ancestor.
 * The duplicate is aria-hidden so screen readers hear the label once.
 */
export function RollText({ children }: { children: string }) {
  return (
    <span className="roll">
      <span>{children}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  );
}
