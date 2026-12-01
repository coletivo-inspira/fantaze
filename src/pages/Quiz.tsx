import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, Clock, Crown, Sparkles, Trophy, Vote, X } from 'lucide-react';
import { useCurrentTheme } from '../hooks/useCurrentTheme';
import { getQuiz, quizTitle } from '../data/quiz';
import { readStorage, writeStorage } from '../services/storage';
import { cn } from '../lib/cn';
import Button from '../components/ui/Button';
import Decor from '../components/ui/Decor';
import ThemeScope from '../components/ui/ThemeScope';

type Phase = 'intro' | 'question' | 'feedback' | 'done';

interface Answer {
  choice: number | null;
  points: number;
}

interface QuizState {
  name: string;
  table: string;
  phase: Phase;
  index: number;
  answers: Answer[];
  finishedAt?: string;
}

const BASE = 100;
const SPEED_BONUS = 50;
const LETTERS = ['A', 'B', 'C', 'D'];
const empty: QuizState = { name: '', table: '', phase: 'intro', index: 0, answers: [] };

export default function Quiz() {
  const { theme } = useCurrentTheme();
  const quiz = getQuiz(theme.id);
  const key = `fantaze:quiz:${theme.id}`;
  const [state, setState] = useState<QuizState>(() => readStorage<QuizState>(key, empty));
  const [timeLeft, setTimeLeft] = useState(quiz?.secondsPerQuestion ?? 20);
  const deadline = useRef(0);

  // Salva o progresso (recarregar a página não zera o jogo)
  useEffect(() => writeStorage(key, state), [key, state]);

  const total = quiz?.questions.length ?? 0;
  const score = state.answers.reduce((s, a) => s + a.points, 0);
  const correct = state.answers.filter((a, i) => quiz && a.choice === quiz.questions[i].answer).length;

  function answer(choice: number | null) {
    if (!quiz) return;
    setState((s) => {
      if (s.phase !== 'question') return s;
      const q = quiz.questions[s.index];
      const left = Math.max(0, (deadline.current - Date.now()) / 1000);
      const ok = choice === q.answer;
      const points = ok ? BASE + Math.round(SPEED_BONUS * (left / quiz.secondsPerQuestion)) : 0;
      return { ...s, phase: 'feedback', answers: [...s.answers, { choice, points }] };
    });
  }

  // Cronômetro da pergunta
  useEffect(() => {
    if (!quiz || state.phase !== 'question') return;
    deadline.current = Date.now() + quiz.secondsPerQuestion * 1000;
    const t = window.setInterval(() => {
      const left = Math.max(0, (deadline.current - Date.now()) / 1000);
      setTimeLeft(left);
      if (left <= 0) {
        window.clearInterval(t);
        answer(null);
      }
    }, 100);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.phase, state.index]);

  function start(name: string, table: string) {
    setTimeLeft(quiz?.secondsPerQuestion ?? 20);
    setState({ name: name.trim(), table: table.trim(), phase: 'question', index: 0, answers: [] });
  }

  function next() {
    setTimeLeft(quiz?.secondsPerQuestion ?? 20);
    setState((s) =>
      s.index + 1 >= total
        ? { ...s, phase: 'done', finishedAt: new Date().toISOString() }
        : { ...s, phase: 'question', index: s.index + 1 },
    );
  }

  function reset() {
    if (window.confirm('Apagar a pontuação deste aparelho e jogar de novo?')) setState(empty);
  }

  return (
    <ThemeScope palette={theme.palette} className="bg-[var(--t-bg)]">
      <section className="relative isolate min-h-[100dvh] overflow-hidden px-4 pb-16 pt-24 sm:px-6 sm:pt-28">
        <Decor name="sparkles" twinkle className="right-[8%] top-28 hidden w-10 sm:block" />
        <Decor name="wing" float className="left-[4%] top-40 hidden w-20 lg:block" />
        <div className="mx-auto max-w-2xl">
          {!quiz ? (
            <p className="py-24 text-center text-[var(--t-ink)]/70">O quiz desta temporada ainda não abriu.</p>
          ) : state.phase === 'intro' ? (
            <Intro themeName={theme.name} total={total} seconds={quiz.secondsPerQuestion} onStart={start} />
          ) : state.phase === 'done' ? (
            <Result
              state={state}
              score={score}
              correct={correct}
              total={total}
              themeName={theme.name}
              onReset={reset}
            />
          ) : (
            <QuestionCard
              key={state.index}
              index={state.index}
              total={total}
              q={quiz.questions[state.index]}
              seconds={quiz.secondsPerQuestion}
              timeLeft={state.phase === 'question' ? timeLeft : 0}
              given={state.phase === 'feedback' ? state.answers[state.index] : undefined}
              score={score}
              name={state.name}
              onAnswer={answer}
              onNext={next}
            />
          )}
        </div>
      </section>
    </ThemeScope>
  );
}

function Intro({ themeName, total, seconds, onStart }: { themeName: string; total: number; seconds: number; onStart: (n: string, t: string) => void }) {
  const [name, setName] = useState('');
  const [table, setTable] = useState('');
  const valid = name.trim().length >= 2;
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="text-center">
      <span className="text-xs font-extrabold uppercase tracking-[0.35em] text-[var(--t-gold)]">Quiz da temporada</span>
      <h1 className="mt-3 font-theme text-6xl font-semibold italic leading-none text-[var(--t-ink)] sm:text-7xl">{themeName}</h1>
      <p className="mx-auto mt-5 max-w-md text-[var(--t-ink)]/75">
        São {total} perguntas, {seconds} segundos para cada uma. Acertou, ganhou 100 pontos, e quanto mais rápido, mais bônus. Quem
        fizer mais pontos no salão leva!
      </p>
      <form
        className="mx-auto mt-8 max-w-sm space-y-4 rounded-[2rem] border border-[var(--t-gold)]/35 bg-[var(--t-surface)] p-6 text-left shadow-xl"
        onSubmit={(e) => {
          e.preventDefault();
          if (valid) onStart(name, table);
        }}
      >
        <label className="block">
          <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[var(--t-ink)]/60">Seu nome</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={40}
            autoComplete="given-name"
            placeholder="Como quer aparecer no ranking"
            className="mt-2 w-full rounded-2xl border border-[var(--t-gold)]/40 bg-white px-4 py-3 text-base text-brand-ink outline-none focus:border-[var(--t-gold)] focus:ring-2 focus:ring-[var(--t-gold)]/30"
          />
        </label>
        <label className="block">
          <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[var(--t-ink)]/60">Mesa (opcional)</span>
          <input
            value={table}
            onChange={(e) => setTable(e.target.value)}
            maxLength={10}
            inputMode="numeric"
            placeholder="Ex.: 7"
            className="mt-2 w-full rounded-2xl border border-[var(--t-gold)]/40 bg-white px-4 py-3 text-base text-brand-ink outline-none focus:border-[var(--t-gold)] focus:ring-2 focus:ring-[var(--t-gold)]/30"
          />
        </label>
        <Button type="submit" variant="theme" size="lg" className="w-full" disabled={!valid} icon={<ArrowRight size={18} />}>
          Começar o quiz
        </Button>
      </form>
    </motion.div>
  );
}

interface QuestionProps {
  index: number;
  total: number;
  q: { question: string; options: string[]; answer: number; fact: string };
  seconds: number;
  timeLeft: number;
  given?: Answer;
  score: number;
  name: string;
  onAnswer: (choice: number) => void;
  onNext: () => void;
}

function QuestionCard({ index, total, q, seconds, timeLeft, given, score, name, onAnswer, onNext }: QuestionProps) {
  const revealed = !!given;
  const pct = revealed ? 0 : (timeLeft / seconds) * 100;
  const urgent = !revealed && timeLeft <= 5;
  return (
    <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.35 }}>
      <div className="flex items-center justify-between gap-3 text-sm font-bold text-[var(--t-ink)]/70">
        <span className="truncate">{name}</span>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--t-ink)] px-3 py-1.5 text-xs font-extrabold text-[var(--t-bg)]">
          <Trophy size={14} /> {score} pts
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between text-xs font-extrabold uppercase tracking-[0.25em] text-[var(--t-gold)]">
        <span>
          Pergunta {index + 1} de {total}
        </span>
        <span className={cn('inline-flex items-center gap-1 tabular-nums', urgent && 'text-brand-purple')}>
          <Clock size={14} /> {revealed ? '—' : Math.ceil(timeLeft)}s
        </span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--t-ink)]/10">
        <div
          className={cn('h-full rounded-full transition-[width] duration-100 ease-linear', urgent ? 'bg-brand-purple' : 'bg-[var(--t-gold)]')}
          style={{ width: `${pct}%` }}
        />
      </div>

      <h2 className="mt-6 text-2xl leading-snug text-[var(--t-ink)] sm:text-3xl">{q.question}</h2>

      <div className="mt-6 grid gap-3">
        {q.options.map((opt, i) => {
          const isRight = revealed && i === q.answer;
          const isWrongPick = revealed && given?.choice === i && i !== q.answer;
          return (
            <button
              key={opt}
              type="button"
              disabled={revealed}
              onClick={() => onAnswer(i)}
              className={cn(
                'flex w-full items-center gap-4 rounded-2xl border-2 bg-white px-4 py-4 text-left text-base font-bold text-brand-ink shadow-sm transition-all',
                !revealed && 'border-[var(--t-gold)]/30 hover:-translate-y-0.5 hover:border-[var(--t-gold)] active:translate-y-0',
                isRight && 'border-emerald-600 bg-emerald-50',
                isWrongPick && 'border-brand-purple bg-red-50',
                revealed && !isRight && !isWrongPick && 'border-transparent opacity-55',
              )}
            >
              <span
                className={cn(
                  'grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-extrabold',
                  isRight ? 'bg-emerald-600 text-white' : isWrongPick ? 'bg-brand-purple text-white' : 'bg-[var(--t-ink)]/8 text-[var(--t-ink)]',
                )}
              >
                {isRight ? <Check size={18} /> : isWrongPick ? <X size={18} /> : LETTERS[i]}
              </span>
              {opt}
            </button>
          );
        })}
      </div>

      <AnimatePresence>
        {revealed && given && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6 rounded-[1.5rem] bg-[var(--t-surface)] p-5 shadow-lg">
            <p className={cn('font-display text-xl', given.points ? 'text-emerald-700' : 'text-brand-purple')}>
              {given.points ? `Acertou! +${given.points} pontos` : given.choice === null ? 'O tempo acabou!' : 'Não foi dessa vez.'}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-[var(--t-ink)]/75">{q.fact}</p>
            <Button type="button" variant="theme" size="lg" className="mt-4 w-full" onClick={onNext} icon={<ArrowRight size={18} />}>
              {index + 1 >= total ? 'Ver meu resultado' : 'Próxima pergunta'}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

interface ResultProps {
  state: QuizState;
  score: number;
  correct: number;
  total: number;
  themeName: string;
  onReset: () => void;
}

function Result({ state, score, correct, total, themeName, onReset }: ResultProps) {
  const time = state.finishedAt ? new Date(state.finishedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '';
  return (
    <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
      <span className="text-xs font-extrabold uppercase tracking-[0.35em] text-[var(--t-gold)]">Resultado · Quiz {themeName}</span>
      <div className="mx-auto mt-5 max-w-md rounded-[2rem] border-4 border-white bg-[var(--t-surface)] p-7 shadow-2xl">
        <Crown className="mx-auto text-[var(--t-gold)]" size={36} />
        <p className="mt-2 break-words text-3xl text-[var(--t-ink)]">{state.name}</p>
        {state.table && <p className="text-sm font-bold text-[var(--t-ink)]/60">Mesa {state.table}</p>}
        <p className="mt-5 font-display text-7xl leading-none text-[var(--t-ink)] tabular-nums">{score}</p>
        <p className="mt-1 text-xs font-extrabold uppercase tracking-[0.3em] text-[var(--t-gold)]">pontos</p>
        <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-[var(--t-ink)] px-4 py-2 text-sm font-extrabold text-[var(--t-bg)]">
          <Sparkles size={16} /> {quizTitle(correct, total)}
        </p>
        <p className="mt-4 text-sm text-[var(--t-ink)]/70">
          {correct} de {total} acertos{time && ` · terminou às ${time}`}
        </p>
        <p className="mt-5 rounded-2xl border border-dashed border-[var(--t-gold)]/60 px-4 py-3 text-sm font-bold text-[var(--t-ink)]/80">
          Mostre esta tela para a equipe. Quem fizer mais pontos no salão vence!
        </p>
      </div>

      <div className="mx-auto mt-8 max-w-md rounded-[2rem] bg-brand-indigo p-6 text-left text-white">
        <p className="text-xs font-extrabold uppercase tracking-[0.3em] text-brand-amber">Próxima temporada</p>
        <p className="mt-2 text-2xl">Qual universo vem depois?</p>
        <p className="mt-2 text-sm text-white/75">Indique o próximo tema. Harry Potter está na disputa, e o mais votado vira o salão da próxima temporada.</p>
        <Button to="/proximos-temas#harry-potter" variant="secondary" size="lg" className="mt-5 w-full" icon={<Vote size={18} />}>
          Indique a próxima temporada
        </Button>
      </div>

      <button type="button" onClick={onReset} className="mt-8 text-xs font-bold text-[var(--t-ink)]/45 underline-offset-4 hover:underline">
        Jogar de novo neste aparelho
      </button>
    </motion.div>
  );
}
