const messages = [
  {
    from: "out",
    text: "Hi Sara, it's Chris at Reynolds HVAC. Your furnace is due for its annual service — $59 tune-ups this month. Want on the schedule?",
  },
  {
    from: "in",
    text: "YES please! Last summer it was struggling.",
  },
  {
    from: "out",
    text: "We'll call today. Also, know anyone dealing with HVAC issues? Send their name & number — $25 thank-you if they get serviced.",
  },
  {
    from: "in",
    text: "My brother-in-law Greg: 775-555-0247.",
  },
];

export function SmsDemo() {
  return (
    <div className="phone-frame animate-float relative mx-auto w-full max-w-[340px] overflow-hidden rounded-[2rem] p-4">
      <div className="mb-4 flex items-center justify-between px-2 text-xs text-steel">
        <span>9:41</span>
        <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] uppercase tracking-wider text-paper">
          Reynolds HVAC
        </span>
        <span>5G</span>
      </div>
      <div className="space-y-3">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`max-w-[88%] rounded-2xl px-3 py-2 text-sm leading-relaxed ${
              m.from === "out"
                ? "bubble-out ml-auto rounded-br-md"
                : "bubble-in rounded-bl-md text-paper"
            }`}
            style={{ animationDelay: `${i * 140}ms` }}
          >
            {m.text}
          </div>
        ))}
      </div>
      <div className="mt-4 rounded-xl border border-white/10 bg-black/20 p-3 text-xs text-steel">
        Referral captured · reward queued · tech spiff ready
      </div>
    </div>
  );
}
