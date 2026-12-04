/**
 * "Email us" link that never shows the address and keeps it out of the page
 * source: the mailto is assembled only when clicked, so scrapers and visitors
 * reading the page don't see it, but the click still opens the inbox.
 */
const PARTS = ["kabelomzwakhe", "gmail.com"];

export function EmailLink({
  subject,
  children = "Email us",
  className,
}: {
  subject?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <a
      href="/contact"
      className={className}
      onClick={(e) => {
        e.preventDefault();
        const q = subject ? `?subject=${encodeURIComponent(subject)}` : "";
        window.location.href = `mailto:${PARTS.join("@")}${q}`;
      }}
    >
      {children}
    </a>
  );
}
