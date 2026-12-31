/** Short messages above the header, from Sanity site settings. Hidden when there are none. */
export function AnnouncementBar({ messages }: { messages: string[] }) {
  if (messages.length === 0) return null;

  return (
    <div
      role="region"
      aria-label="Announcement"
      className="bg-on-surface px-margin py-2.5 text-center"
    >
      <ul role="list" className="flex justify-center gap-x-8">
        {messages.map((message, index) => (
          // Small screens have room for one message: show the first.
          <li
            key={index}
            className={`type-body-sm text-surface wrap-anywhere ${index > 0 ? "hidden sm:block" : ""}`}
          >
            {message}
          </li>
        ))}
      </ul>
    </div>
  );
}