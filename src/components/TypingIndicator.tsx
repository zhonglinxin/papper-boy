interface TypingIndicatorProps {
  name: string;
  avatar: string;
}

export default function TypingIndicator({ name, avatar }: TypingIndicatorProps) {
  return (
    <div className="animate-fade-in-up flex items-end gap-2.5 px-4">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={avatar}
        alt={name}
        className="size-10 shrink-0 rounded-full object-cover shadow-sm"
      />
      <div className="flex items-center gap-2 rounded-2xl rounded-bl-md bg-white px-4 py-3 shadow-sm">
        <span className="flex items-center gap-1">
          {[0, 1, 2].map((index) => (
            <span
              key={index}
              className="size-1.5 rounded-full bg-[#8b8b8b]"
              style={{
                animation: "dot-bounce 1.1s infinite",
                animationDelay: `${index * 0.16}s`,
              }}
            />
          ))}
        </span>
        <span className="text-xs text-[#9a9a9a]">{name}正在输入...</span>
      </div>
    </div>
  );
}
