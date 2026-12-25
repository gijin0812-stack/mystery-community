import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import type { Hypothesis, MysteryCase, Vote } from '@/types/mystery';



type HypothesisSummary = Pick<
  Hypothesis,
  'id' | 'case_id' | 'label' | 'title' | 'display_order'
>;
type VoteSummary = Pick<Vote, 'case_id' | 'hypothesis_id'>;

interface CaseCardView {
  caseItem: MysteryCase;
  totalVotes: number;
  leadingHypothesis: {
    label: string;
    title: string;
    voteCount: number;
    percentage: number;
  } | null;
}

export default async function HomePage() {
  const [casesRes, hypothesesRes, votesRes] = await Promise.all([
    supabase
      .from('cases')
      .select('*')
      .order('created_at', { ascending: false }),
    supabase
      .from('hypotheses')
      .select('id, case_id, label, title, display_order')
      .order('display_order', { ascending: true }),
    supabase.from('votes').select('case_id, hypothesis_id'),
  ]);

  const hasError = casesRes.error || hypothesesRes.error || votesRes.error;

  const cases = (casesRes.data ?? []) as MysteryCase[];
  const hypotheses = (hypothesesRes.data ?? []) as HypothesisSummary[];
  const votes = (votesRes.data ?? []) as VoteSummary[];

  const cardList: CaseCardView[] = cases.map((caseItem) => {
    const caseHypotheses = hypotheses.filter((h) => h.case_id === caseItem.id);
    const caseVotes = votes.filter((v) => v.case_id === caseItem.id);
    const totalVotes = caseVotes.length;

    if (totalVotes === 0 || caseHypotheses.length === 0) {
      return {
        caseItem,
        totalVotes,
        leadingHypothesis: null,
      };
    }

    const voteCounts = new Map<number, number>();
    for (const vote of caseVotes) {
      voteCounts.set(
        vote.hypothesis_id,
        (voteCounts.get(vote.hypothesis_id) ?? 0) + 1
      );
    }

    let topHypothesis: HypothesisSummary | null = null;
    let maxVotes = -1;

    for (const hyp of caseHypotheses) {
      const count = voteCounts.get(hyp.id) ?? 0;
      if (count > maxVotes) {
        maxVotes = count;
        topHypothesis = hyp;
      }
    }

    return {
      caseItem,
      totalVotes,
      leadingHypothesis:
        topHypothesis && maxVotes > 0
          ? {
              label: topHypothesis.label,
              title: topHypothesis.title,
              voteCount: maxVotes,
              percentage: Math.round((maxVotes / totalVotes) * 100),
            }
          : null,
    };
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800/80 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-5 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-amber-500/40 bg-amber-500/10 text-sm font-bold text-amber-400">
              M
            </span>
            <div>
              <p className="text-base font-bold tracking-tight text-slate-100">
                COLD CASE ARCHIVE
              </p>
              <p className="text-xs text-slate-400">
                AI 가설 분석 × 집단지성 미스터리 추리소
              </p>
            </div>
          </Link>
          <span className="rounded-full border border-slate-800 bg-slate-900 px-3 py-1 text-xs text-slate-400">
            등록 사건 {cases.length}건
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <section className="mb-10 rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 p-6 sm:p-8">
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-amber-400">
            Mystery Deduction Community
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            전 세계 미제·미스터리 사건 파일
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
            AI가 정리한 사건의 팩트와 핵심 가설을 검토하고, 가장 설득력 있는
            가설에 투표하세요. 여러분의 추리 근거가 모여 사건의 결론을
            완성합니다.
          </p>
        </section>

        {hasError ? (
          <div className="rounded-xl border border-red-500/40 bg-red-950/30 p-6 text-sm text-red-200">
            데이터를 불러오는 중 오류가 발생했습니다:{' '}
            {casesRes.error?.message ||
              hypothesesRes.error?.message ||
              votesRes.error?.message}
          </div>
        ) : cardList.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-12 text-center text-slate-400">
            아직 등록된 미스터리 사건이 없습니다. Supabase DB에 사건 데이터를
            추가해 주세요.
          </div>
        ) : (
          <section className="grid gap-5 md:grid-cols-2">
            {cardList.map(({ caseItem, totalVotes, leadingHypothesis }) => (
              <Link
                key={caseItem.id}
                href={`/cases/${caseItem.id}`}
                className="group flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-500/50 hover:bg-slate-900 hover:shadow-lg hover:shadow-amber-950/20"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-md border border-slate-700 bg-slate-800/90 px-2.5 py-1 text-xs font-medium text-slate-300">
                      {caseItem.year} · {caseItem.country}
                    </span>
                    <span className="text-xs text-slate-500">
                      누적 {totalVotes}표
                    </span>
                  </div>

                  <h2 className="text-lg font-bold text-slate-100 transition-colors group-hover:text-amber-300">
                    {caseItem.title}
                  </h2>

                  <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-slate-400">
                    {caseItem.summary}
                  </p>
                </div>

                <div className="mt-6 border-t border-slate-800/80 pt-4">
                  {leadingHypothesis ? (
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400">
                          <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                          현재 유력 가설
                        </span>
                        <span className="text-xs font-semibold text-amber-300">
                          {leadingHypothesis.percentage}% (
                          {leadingHypothesis.voteCount}표)
                        </span>
                      </div>
                      <p className="truncate rounded-lg border border-amber-500/20 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-200">
                        {leadingHypothesis.label} · {leadingHypothesis.title}
                      </p>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-xs text-slate-400">
                      <span>아직 집계된 투표가 없습니다</span>
                      <span className="font-medium text-amber-400 group-hover:underline">
                        첫 투표 참여하기 →
                      </span>
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
