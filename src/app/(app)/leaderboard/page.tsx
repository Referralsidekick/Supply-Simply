import { auth } from "@/lib/auth";
import { getStore } from "@/lib/db";
import { dashboardMetrics } from "@/lib/analytics";

export default async function LeaderboardPage() {
  const session = await auth();
  const store = await getStore();
  const metrics = dashboardMetrics(store, session!.user.orgId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl text-paper-bright">
          Tech leaderboard
        </h1>
        <p className="mt-2 text-steel">
          Ranked by referral revenue — the same scoreboard ReferPro uses to
          motivate the field.
        </p>
      </div>
      <div className="panel overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-white/10 text-xs uppercase tracking-wider text-steel">
            <tr>
              <th className="px-5 py-3 font-medium">Rank</th>
              <th className="px-5 py-3 font-medium">Technician</th>
              <th className="px-5 py-3 font-medium">Referrals</th>
              <th className="px-5 py-3 font-medium">Converted</th>
              <th className="px-5 py-3 font-medium">Revenue</th>
            </tr>
          </thead>
          <tbody>
            {metrics.leaderboard.map((row, i) => (
              <tr key={row.id} className="border-t border-white/5">
                <td className="px-5 py-4 text-2xl font-[family-name:var(--font-display)] text-signal">
                  {i + 1}
                </td>
                <td className="px-5 py-4 text-paper">{row.name}</td>
                <td className="px-5 py-4">{row.referrals}</td>
                <td className="px-5 py-4">{row.converted}</td>
                <td className="px-5 py-4 text-lg text-paper-bright">
                  {row.revenueLabel}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
