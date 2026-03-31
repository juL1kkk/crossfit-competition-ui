"use client";

import React, { useMemo, useState } from "react";
import {
  Trophy,
  CalendarDays,
  Clock3,
  Search,
  ChevronRight,
  PlayCircle,
  Upload,
  CheckCircle2,
  AlertCircle,
  Filter,
  Medal,
  Flame,
  User,
  Shield,
  Gavel,
  Settings2,
  Eye,
  FileVideo,
  BarChart3,
  MapPin,
  TimerReset,
  ArrowUpRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";

type PublicView = "home" | "competition" | "submit" | "dashboard" | "leaderboard";
type InternalView = "judge" | "admin";
type ViewMode = "public" | InternalView;
type CompetitionStatus = "ACTIVE" | "OPEN" | "UPCOMING" | "FINISHED";
type SubmissionStatus = "Not submitted" | "Pending" | "In review" | "Approved" | "Needs correction" | "Locked";
type AthleteRow = { rank: number; name: string; division: string; country: string; points: number; trend: string; wod1: string; wod2: string; wod3: string };
type Competition = {
  id: string;
  title: string;
  status: CompetitionStatus;
  division: string;
  format: string;
  dates: string;
  location: string;
  description: string;
  deadline: string;
  athletes: number;
  cover: string;
};

type Wod = {
  id: string;
  title: string;
  format: string;
  description: string;
  deadline: string;
  state: SubmissionStatus;
};

const competitions: Competition[] = [
  {
    id: "spring-throwdown-2026",
    title: "Spring Throwdown 2026",
    status: "ACTIVE",
    division: "RX / Scaled / Masters",
    format: "3 online WOD",
    dates: "02–07 Apr 2026",
    location: "Online worldwide",
    description: "Квалификационный онлайн-турнир с видео-подтверждением, live leaderboard и прозрачной системой judge review.",
    deadline: "До конца регистрации 02:14:33",
    athletes: 1248,
    cover: "from-orange-500/30 via-red-500/10 to-transparent",
  },
  {
    id: "team-wod-battle",
    title: "Team WOD Battle",
    status: "OPEN",
    division: "Teams",
    format: "2 stages",
    dates: "15–18 Apr 2026",
    location: "Online Europe",
    description: "Командный формат с двумя этапами, отдельным ранкингом и гибкой загрузкой результатов.",
    deadline: "Регистрация открыта",
    athletes: 312,
    cover: "from-sky-500/25 via-cyan-500/10 to-transparent",
  },
  {
    id: "open-qualifier",
    title: "Open Qualifier",
    status: "UPCOMING",
    division: "RX / Intermediate",
    format: "3 этапа",
    dates: "25–30 Apr 2026",
    location: "Online global",
    description: "Новый сезонный онлайн-квалифаер с несколькими этапами публикации заданий и финальным cut-off.",
    deadline: "Скоро старт",
    athletes: 0,
    cover: "from-zinc-500/25 via-white/5 to-transparent",
  },
];

const leaderboard: AthleteRow[] = [
  { rank: 1, name: "Ivan Petrov", division: "RX Men", country: "Serbia", points: 284, trend: "↑1", wod1: "06:42", wod2: "244", wod3: "138 kg" },
  { rank: 2, name: "Alex Morgan", division: "RX Men", country: "USA", points: 279, trend: "—", wod1: "06:49", wod2: "239", wod3: "136 kg" },
  { rank: 3, name: "Elena Volkova", division: "RX Women", country: "Bulgaria", points: 275, trend: "↑3", wod1: "07:01", wod2: "232", wod3: "97 kg" },
  { rank: 18, name: "You", division: "RX Men", country: "Kazakhstan", points: 188, trend: "YOU", wod1: "08:13", wod2: "198", wod3: "112 kg" },
];

const myWods: Wod[] = [
  {
    id: "w1",
    title: "WOD 1 — For Time",
    format: "21-15-9 Thrusters / Pull-ups",
    description: "Непрерывное видео, таймер и полный кадр с оборудованием должны быть видны до старта.",
    deadline: "02 Apr • 21:00",
    state: "In review",
  },
  {
    id: "w2",
    title: "WOD 2 — AMRAP 12",
    format: "Toes-to-bar / Box jump overs / Kettlebell swings",
    description: "После публикации задания результат можно отправить до истечения дедлайна.",
    deadline: "03 Apr • 21:00",
    state: "Not submitted",
  },
  {
    id: "w3",
    title: "WOD 3 — Max Load",
    format: "Clean & Jerk",
    description: "Третий этап откроется после завершения предыдущего window.",
    deadline: "Откроется позже",
    state: "Locked",
  },
];

const reviewQueue = [
  { athlete: "Ivan Petrov", score: "06:42", status: "In review" },
  { athlete: "Alex Morgan", score: "06:49", status: "Approved" },
  { athlete: "Maria Lee", score: "07:01", status: "Needs correction" },
  { athlete: "John Carter", score: "06:58", status: "Pending" },
];

function statusClass(status: string) {
  if (["ACTIVE", "Approved"].some((s) => status.includes(s))) return "border-lime-500/30 bg-lime-500/15 text-lime-300";
  if (["OPEN", "Pending", "In review"].some((s) => status.includes(s))) return "border-orange-500/30 bg-orange-500/15 text-orange-300";
  if (["UPCOMING", "Needs correction", "Locked"].some((s) => status.includes(s))) return "border-red-500/30 bg-red-500/15 text-red-300";
  return "border-white/10 bg-white/5 text-zinc-300";
}

function shellCard(title: string, subtitle?: string, action?: React.ReactNode) {
  return (
    <div className="mb-5 flex items-start justify-between gap-4 border-b border-white/5 p-5">
      <div>
        <h3 className="text-lg font-bold tracking-tight text-white">{title}</h3>
        {subtitle ? <p className="mt-1 text-sm text-zinc-400">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  );
}

function AppCard({ title, subtitle, action, children }: { title: string; subtitle?: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="rounded-[28px] border border-white/10 bg-zinc-900/80 shadow-2xl shadow-black/30 backdrop-blur">
      {shellCard(title, subtitle, action)}
      <div className="p-5">{children}</div>
    </div>
  );
}

function StatusPill({ value }: { value: string }) {
  return <span className={`inline-flex rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] ${statusClass(value)}`}>{value}</span>;
}

function SectionTitle({ title, desc, action }: { title: string; desc?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
      <div>
        <h2 className="text-2xl font-black uppercase tracking-tight text-white md:text-3xl">{title}</h2>
        {desc ? <p className="mt-1 text-sm text-zinc-400">{desc}</p> : null}
      </div>
      {action}
    </div>
  );
}

function StatTile({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <div className="text-2xl font-black text-white">{value}</div>
      <div className="mt-1 text-xs uppercase tracking-[0.2em] text-zinc-400">{label}</div>
      <div className="mt-2 text-xs text-zinc-500">{hint}</div>
    </div>
  );
}

function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex min-h-[220px] flex-col items-center justify-center rounded-[24px] border border-dashed border-white/15 bg-white/[0.03] p-8 text-center">
      <AlertCircle className="mb-3 h-10 w-10 text-zinc-500" />
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-zinc-400">{text}</p>
    </div>
  );
}

function PublicHeader({ onNavigate }: { onNavigate: (view: PublicView) => void }) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-black/60 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-6">
        <button className="flex items-center gap-3" onClick={() => onNavigate("home")}>
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-500 font-black text-black">W</div>
          <div className="text-left">
            <div className="text-sm font-black uppercase tracking-[0.2em] text-zinc-400">WOD Arena</div>
            <div className="text-base font-bold text-white">Online Competition Platform</div>
          </div>
        </button>

        <nav className="hidden items-center gap-6 md:flex">
          <button onClick={() => onNavigate("home")} className="text-sm text-zinc-300 transition hover:text-white">Соревнования</button>
          <button onClick={() => onNavigate("leaderboard")} className="text-sm text-zinc-300 transition hover:text-white">Лидерборд</button>
          <button onClick={() => onNavigate("dashboard")} className="text-sm text-zinc-300 transition hover:text-white">Мой кабинет</button>
          <button className="text-sm text-zinc-300 transition hover:text-white">FAQ</button>
        </nav>

        <div className="flex items-center gap-3">
          <Button variant="outline" className="hidden rounded-2xl border-white/10 bg-transparent px-4 py-2 text-sm text-zinc-200 md:inline-flex">Войти</Button>
          <Button onClick={() => onNavigate("competition")} className="rounded-2xl bg-orange-500 px-4 py-2 text-sm font-bold text-black transition hover:scale-[1.02] hover:bg-orange-400">Принять участие</Button>
        </div>
      </div>
    </header>
  );
}

function CompetitionsHub({ onOpenCompetition, onOpenLeaderboard }: { onOpenCompetition: () => void; onOpenLeaderboard: () => void }) {
  return (
    <>
      <section className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 p-6 shadow-2xl shadow-orange-900/10 md:p-8">
          <div className="mb-3 inline-flex rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-orange-300">
            Active now
          </div>
          <h1 className="max-w-3xl text-4xl font-black uppercase leading-none tracking-tight text-white md:text-6xl">
            Онлайн-турниры, где всё удобно участнику
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-zinc-300 md:text-base">
            Главный акцент — быстрый просмотр турниров, понятные дедлайны, понятный прогресс по WOD и прозрачный лидерборд. Внутренние роли не видны обычному участнику.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={onOpenCompetition} className="rounded-2xl bg-orange-500 px-5 py-3 text-sm font-bold text-black hover:bg-orange-400">Открыть турнир</Button>
            <Button onClick={onOpenLeaderboard} variant="outline" className="rounded-2xl border-white/10 px-5 py-3 text-sm font-medium text-white">Смотреть рейтинг</Button>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <StatTile label="спортсменов" value="1 200+" hint="в активных турнирах" />
            <StatTile label="турниров" value="8" hint="в разных статусах" />
            <StatTile label="wod live" value="3" hint="доступны прямо сейчас" />
          </div>
        </div>

        <AppCard title="Live Leaderboard" subtitle="Быстрый срез по текущему турниру">
          <div className="space-y-3">
            {leaderboard.slice(0, 3).map((item) => (
              <div key={item.rank} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-4">
                <div>
                  <div className="text-xs uppercase tracking-[0.2em] text-zinc-500">#{item.rank}</div>
                  <div className="text-sm font-bold text-white">{item.name}</div>
                  <div className="text-xs text-zinc-400">{item.division}</div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-black text-white">{item.points}</div>
                  <div className="text-xs text-zinc-400">{item.trend}</div>
                </div>
              </div>
            ))}
          </div>
          <Button onClick={onOpenLeaderboard} variant="outline" className="mt-4 w-full rounded-2xl border-white/10 bg-transparent text-white">Открыть полный рейтинг</Button>
        </AppCard>
      </section>

      <section>
        <SectionTitle title="Текущие соревнования" desc="Главный экран как каталог турниров, а не общая витрина ролей и системных панелей." />
        <div className="grid gap-5 lg:grid-cols-3">
          {competitions.map((item) => (
            <button key={item.id} onClick={onOpenCompetition} className="group rounded-[2rem] border border-white/10 bg-zinc-950 p-5 text-left transition duration-200 hover:-translate-y-1 hover:border-orange-500/30 hover:shadow-2xl hover:shadow-orange-900/10">
              <div className={`mb-6 h-40 rounded-[1.5rem] bg-gradient-to-br ${item.cover}`} />
              <StatusPill value={item.status} />
              <h3 className="mt-4 text-2xl font-black uppercase leading-tight text-white">{item.title}</h3>
              <p className="mt-2 text-sm text-zinc-400">{item.division} • {item.format}</p>
              <div className="mt-4 grid gap-2 text-sm text-zinc-300">
                <div className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-zinc-500" /> {item.dates}</div>
                <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-zinc-500" /> {item.location}</div>
                <div className="flex items-center gap-2"><UsersIcon /> {item.athletes} athletes</div>
              </div>
              <div className="mt-4 border-t border-white/10 pt-4">
                <div className="text-sm text-zinc-400">{item.deadline}</div>
                <div className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-white">Подробнее <ChevronRight className="h-4 w-4" /></div>
              </div>
            </button>
          ))}
        </div>
      </section>
    </>
  );
}

function CompetitionPage({ onSubmit, onGoDashboard, onLeaderboard }: { onSubmit: () => void; onGoDashboard: () => void; onLeaderboard: () => void }) {
  const competition = competitions[0];
  return (
    <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
      <div className="space-y-6">
        <div className="rounded-[2rem] border border-white/10 bg-zinc-950 p-6 md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <StatusPill value={competition.status} />
              <h1 className="mt-4 text-4xl font-black uppercase tracking-tight text-white">{competition.title}</h1>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-zinc-300">{competition.description}</p>
            </div>
            <div className="rounded-full bg-red-500/15 px-3 py-1 text-xs font-bold uppercase tracking-[0.15em] text-red-300">
              {competition.deadline}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2 text-xs uppercase tracking-[0.15em] text-zinc-400">
            <button className="rounded-full border border-white/10 px-3 py-2">Задания</button>
            <button onClick={onLeaderboard} className="rounded-full border border-white/10 px-3 py-2">Результаты</button>
            <button className="rounded-full border border-white/10 px-3 py-2">Правила</button>
            <button onClick={onGoDashboard} className="rounded-full border border-white/10 px-3 py-2">Мой прогресс</button>
          </div>
        </div>

        <SectionTitle title="Workout'ы" desc="Каждый WOD — отдельная понятная карточка с дедлайном, статусом и быстрым действием." />
        <div className="space-y-4">
          {myWods.map((wod) => (
            <div key={wod.id} className="rounded-[1.75rem] border border-white/10 bg-zinc-950 p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="text-lg font-bold text-white">{wod.title}</div>
                  <div className="mt-1 text-sm text-zinc-300">{wod.format}</div>
                  <div className="mt-2 max-w-3xl text-sm leading-6 text-zinc-400">{wod.description}</div>
                </div>
                <StatusPill value={wod.state} />
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                <div className="inline-flex items-center gap-2 text-sm text-zinc-300"><Clock3 className="h-4 w-4 text-zinc-500" /> {wod.deadline}</div>
                <div className="flex flex-wrap gap-3">
                  <Button onClick={onSubmit} className="rounded-2xl bg-orange-500 text-sm font-bold text-black hover:bg-orange-400">Отправить результат</Button>
                  <Button variant="outline" className="rounded-2xl border-white/10 bg-transparent text-white">Смотреть детали</Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-6">
        <AppCard title="Мой прогресс" subtitle="Ключевая сводка участника по турниру">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-1">
            <StatTile label="текущий ранг" value="#18" hint="из 184 в RX Men" />
            <StatTile label="отправлено wod" value="1 / 3" hint="ещё 2 до завершения турнира" />
            <StatTile label="очки" value="188" hint="предварительный итог" />
          </div>
        </AppCard>

        <AppCard title="Краткие правила" subtitle="На виду только то, что полезно участнику">
          <div className="space-y-3 text-sm text-zinc-300">
            {[
              "Видео должно быть непрерывным и загружено до дедлайна.",
              "До старта в кадре должны быть видны таймер и оборудование.",
              "Если судья запросит правку, submission можно отправить повторно.",
              "Предварительный лидерборд обновляется после проверки видео.",
            ].map((rule) => (
              <div key={rule} className="flex gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-lime-300" />
                <span>{rule}</span>
              </div>
            ))}
          </div>
        </AppCard>
      </div>
    </section>
  );
}

function SubmissionPage() {
  return (
    <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <AppCard title="Отправка результата" subtitle="Минимум шагов и хороший приоритет для дедлайна">
        <div className="space-y-4">
          <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-200">
            Дедлайн через 14ч 22м. После окончания окно отправки будет заблокировано.
          </div>
          <div className="grid gap-4 md:grid-cols-[1fr_280px]">
            <div className="space-y-4">
              <Field label="Результат">
                <Input defaultValue="06:42" className="text-lg font-black text-white" />
              </Field>
              <Field label="Tie-break">
                <Input defaultValue="04:10" />
              </Field>
              <Field label="Комментарий">
                <Textarea rows={4} defaultValue="Все повторы записаны в одном дубле" />
              </Field>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="text-sm font-bold uppercase tracking-[0.15em] text-zinc-400">WOD summary</div>
              <div className="mt-3 text-lg font-black text-white">21-15-9</div>
              <div className="text-sm text-zinc-400">Thrusters / Pull-ups</div>
              <div className="mt-4 rounded-2xl border border-white/10 bg-zinc-950 p-3 text-sm text-zinc-300">Deadline: 02 Apr, 21:00</div>
            </div>
          </div>
          <div className="rounded-[1.75rem] border border-dashed border-white/15 bg-zinc-950 p-6 text-center">
            <div className="text-sm font-bold uppercase tracking-[0.15em] text-zinc-500">Видео подтверждение</div>
            <div className="mt-2 text-white">Drag & Drop video или вставьте ссылку</div>
            <div className="mt-2 text-sm text-zinc-400">mp4 / mov / YouTube / Drive</div>
            <div className="mt-4 h-2 rounded-full bg-white/10">
              <div className="h-2 w-1/2 rounded-full bg-orange-500" />
            </div>
          </div>
          <div className="flex flex-wrap justify-end gap-3">
            <Button variant="outline" className="rounded-2xl border-white/10 bg-transparent text-white">Сохранить черновик</Button>
            <Button className="rounded-2xl bg-orange-500 text-sm font-bold text-black hover:bg-orange-400">Отправить результат</Button>
          </div>
        </div>
      </AppCard>

      <AppCard title="Что увидит участник после отправки" subtitle="Сразу понятный статус без лишней служебной информации">
        <div className="space-y-4">
          {[
            ["WOD1", "06:42", "Video attached", "In review"],
            ["WOD2", "—", "—", "Not submitted"],
            ["WOD3", "—", "—", "Locked"],
          ].map(([wod, score, video, status]) => (
            <div key={wod} className="grid grid-cols-[90px_1fr_1fr_auto] items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3 text-sm">
              <div className="font-bold text-white">{wod}</div>
              <div className="text-zinc-200">{score}</div>
              <div className="text-zinc-400">{video}</div>
              <StatusPill value={status} />
            </div>
          ))}
          <EmptyState title="Empty state для нового участника" text="Если результатов ещё нет, здесь можно показывать CTA на первую отправку и краткое объяснение процесса." />
        </div>
      </AppCard>
    </section>
  );
}

function ParticipantDashboard() {
  return (
    <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
      <AppCard title="Личный кабинет" subtitle="Фокус на моих турнирах и моих отправках">
        <div className="grid gap-4 md:grid-cols-[120px_1fr]">
          <div className="flex h-28 w-28 items-center justify-center rounded-[1.75rem] bg-gradient-to-br from-orange-500 to-red-500 text-3xl font-black text-black">IP</div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="text-xl font-black text-white">Ivan Petrov</div>
            <div className="mt-1 text-sm text-zinc-400">RX Men · Steel Box · Season rank #24</div>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full border border-white/10 px-3 py-2 text-xs uppercase tracking-[0.15em] text-zinc-300">12 competitions</span>
              <span className="rounded-full border border-lime-500/30 bg-lime-500/10 px-3 py-2 text-xs uppercase tracking-[0.15em] text-lime-300">Rank #18 now</span>
            </div>
          </div>
        </div>
      </AppCard>

      <AppCard title="Мои турниры" subtitle="Участник должен быстро понимать, где он сейчас и что ещё нужно сделать">
        <div className="space-y-3">
          {competitions.slice(0, 2).map((item) => (
            <div key={item.id} className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="text-base font-bold text-white">{item.title}</div>
                <div className="mt-1 text-sm text-zinc-400">{item.dates} • {item.division}</div>
              </div>
              <div className="flex items-center gap-3">
                <StatusPill value={item.status} />
                <Button variant="outline" className="rounded-2xl border-white/10 bg-transparent text-white">Открыть</Button>
              </div>
            </div>
          ))}
        </div>
      </AppCard>

      <div className="xl:col-span-2">
        <AppCard title="Мои отправленные результаты" subtitle="Карточный список вместо перегруженной таблицы">
          <div className="grid gap-4 lg:grid-cols-3">
            {myWods.map((item) => (
              <div key={item.id} className="rounded-[1.5rem] border border-white/10 bg-zinc-950 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-base font-bold text-white">{item.title}</div>
                    <div className="mt-1 text-sm text-zinc-400">{item.format}</div>
                  </div>
                  <StatusPill value={item.state} />
                </div>
                <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-3 text-sm text-zinc-300">
                  <div className="flex items-center justify-between"><span>Claimed result</span><span className="font-bold text-white">{item.id === "w1" ? "06:42" : "—"}</span></div>
                  <div className="mt-2 flex items-center justify-between"><span>Deadline</span><span>{item.deadline}</span></div>
                </div>
                <div className="mt-4 flex gap-3">
                  <Button className="flex-1 rounded-2xl bg-orange-500 text-sm font-bold text-black hover:bg-orange-400"><Upload className="mr-2 h-4 w-4" />Загрузить</Button>
                  <Button variant="outline" className="rounded-2xl border-white/10 bg-transparent text-white"><Eye className="h-4 w-4" /></Button>
                </div>
              </div>
            ))}
          </div>
        </AppCard>
      </div>
    </section>
  );
}

function LeaderboardPage() {
  const [division, setDivision] = useState("RX Men");
  const [search, setSearch] = useState("");
  const filtered = useMemo(() => leaderboard.filter((row) => row.name.toLowerCase().includes(search.toLowerCase()) && (division === "All" || row.division === division)), [search, division]);

  return (
    <section>
      <SectionTitle
        title="Лидерборд"
        desc="Большая и чистая таблица рейтинга с фильтрами. Тут логика просмотра турнира намного удобнее."
        action={<StatusPill value="ACTIVE" />}
      />
      <AppCard title="Overall standings" subtitle="Spring Throwdown 2026">
        <div className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <div className="relative min-w-[240px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-zinc-500" />
              <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search athlete" className="pl-9" />
            </div>
            <Select value={division} onValueChange={setDivision}>
              <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All divisions</SelectItem>
                <SelectItem value="RX Men">RX Men</SelectItem>
                <SelectItem value="RX Women">RX Women</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" className="rounded-2xl border-white/10 bg-transparent text-white"><Filter className="mr-2 h-4 w-4" />Больше фильтров</Button>
          </div>

          <div className="overflow-hidden rounded-[1.5rem] border border-white/10">
            <div className="grid grid-cols-[60px_1.5fr_1fr_1fr_1fr_90px] bg-white/10 px-4 py-3 text-xs font-bold uppercase tracking-[0.15em] text-zinc-400">
              <div>#</div>
              <div>Athlete</div>
              <div>WOD1</div>
              <div>WOD2</div>
              <div>WOD3</div>
              <div>PTS</div>
            </div>
            {filtered.map((row) => (
              <div key={row.rank + row.name} className={`grid grid-cols-[60px_1.5fr_1fr_1fr_1fr_90px] items-center border-t border-white/5 px-4 py-3 text-sm ${row.name === "You" ? "bg-orange-500/10" : "bg-zinc-950"}`}>
                <div className="font-black text-white">{row.rank}</div>
                <div>
                  <div className="font-bold text-white">{row.name}</div>
                  <div className="text-xs text-zinc-400">{row.division} · {row.country}</div>
                </div>
                <div className="text-zinc-300">{row.wod1}</div>
                <div className="text-zinc-300">{row.wod2}</div>
                <div className="text-zinc-300">{row.wod3}</div>
                <div className="font-black text-white">{row.points}</div>
              </div>
            ))}
          </div>
        </div>
      </AppCard>
    </section>
  );
}

function JudgePanel() {
  return (
    <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <AppCard title="Judge Queue" subtitle="Скрыто от участника. Это internal preview слой.">
        <div className="space-y-2">
          {reviewQueue.map((item, i) => (
            <div key={item.athlete} className={`rounded-2xl border p-3 ${i === 0 ? "border-orange-500/40 bg-orange-500/10" : "border-white/10 bg-white/5"}`}>
              <div className="text-sm font-bold text-white">#{430 + i} {item.athlete}</div>
              <div className="mt-1 text-xs text-zinc-400">{item.score} · {item.status}</div>
            </div>
          ))}
        </div>
      </AppCard>

      <AppCard title="Judge Review" subtitle="Карточка судейства отдельно от публичного сценария">
        <div className="space-y-4">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xl font-black text-white">Ivan Petrov</div>
                <div className="text-sm text-zinc-400">RX Men · Submitted 31 Mar 18:42 · Claimed 06:42</div>
              </div>
              <StatusPill value="In review" />
            </div>
          </div>
          <div className="flex h-64 items-center justify-center rounded-[1.75rem] border border-white/10 bg-gradient-to-br from-zinc-800 to-black text-sm uppercase tracking-[0.3em] text-zinc-500">Video player</div>
          <div className="rounded-2xl border border-white/10 bg-zinc-950 p-4">
            <div className="mb-3 text-sm font-bold uppercase tracking-[0.15em] text-zinc-500">Standards checklist</div>
            <div className="grid gap-2 text-sm text-zinc-300">
              <label className="flex items-center gap-3"><input type="checkbox" defaultChecked /> Full lockout</label>
              <label className="flex items-center gap-3"><input type="checkbox" defaultChecked /> Chest to bar standard</label>
              <label className="flex items-center gap-3"><input type="checkbox" /> Count valid</label>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-[1fr_180px]">
              <Textarea rows={3} placeholder="Комментарий судьи" />
              <Input defaultValue="06:51" />
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <Button className="rounded-2xl bg-lime-500 px-4 py-3 text-sm font-bold text-black hover:bg-lime-400">✅ Принять</Button>
              <Button className="rounded-2xl bg-red-500 px-4 py-3 text-sm font-bold text-white hover:bg-red-400">❌ Отклонить</Button>
              <Button variant="outline" className="rounded-2xl border-orange-500/30 bg-orange-500/10 px-4 py-3 text-sm font-bold text-orange-300">✏️ Скорректировать</Button>
            </div>
          </div>
        </div>
      </AppCard>
    </section>
  );
}

function AdminPanel() {
  return (
    <section>
      <AppCard title="Admin Panel" subtitle="Тоже отдельный internal слой, без смешивания с participant UX">
        <div className="grid gap-4 lg:grid-cols-[180px_1fr]">
          <div className="rounded-2xl border border-white/10 bg-zinc-950 p-3">
            <div className="space-y-2 text-sm">
              {['Overview', 'Competitions', 'WODs', 'Users', 'Judges', 'Results', 'News', 'Analytics'].map((item, i) => (
                <div key={item} className={`rounded-2xl px-3 py-2 ${i === 1 ? 'bg-orange-500 text-black font-bold' : 'bg-white/5 text-zinc-300'}`}>{item}</div>
              ))}
            </div>
          </div>
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Input defaultValue="Spring Throwdown 2026" />
              <Input defaultValue="spring-throwdown-2026" />
              <Input defaultValue="Draft" />
              <Input defaultValue="02 Apr 2026 – 07 Apr 2026" />
            </div>
            <Textarea rows={4} defaultValue="Онлайн-турнир с 3 WOD, дивизионами и видео-судейством" />
            <div className="rounded-[1.75rem] border border-dashed border-white/15 bg-white/5 p-5 text-center text-sm text-zinc-400">Upload cover / баннер соревнования</div>
            <div className="rounded-2xl border border-white/10 bg-zinc-950 p-4">
              <div className="mb-3 text-sm font-bold uppercase tracking-[0.15em] text-zinc-500">WOD Builder</div>
              <div className="grid gap-4 md:grid-cols-2">
                <Input defaultValue="WOD 1" />
                <Input defaultValue="For Time" />
              </div>
              <Textarea rows={3} defaultValue="21-15-9 Thrusters / Pull-ups" className="mt-4" />
              <div className="mt-4 flex flex-wrap justify-end gap-3">
                <Button variant="outline" className="rounded-2xl border-white/10 bg-transparent text-white">Сохранить черновик</Button>
                <Button className="rounded-2xl bg-orange-500 text-sm font-bold text-black hover:bg-orange-400">Опубликовать</Button>
              </div>
            </div>
          </div>
        </div>
      </AppCard>
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="mb-2 block text-xs font-bold uppercase tracking-[0.15em] text-zinc-500">{label}</Label>
      {children}
    </div>
  );
}

function UsersIcon() {
  return <User className="h-4 w-4 text-zinc-500" />;
}

export default function CrossfitCompetitionMockup() {
  const [publicView, setPublicView] = useState<PublicView>("home");
  const [mode, setMode] = useState<ViewMode>("public");

  return (
    <div className="min-h-screen bg-[#f6f7fb] text-slate-900">
      <div className="bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.10),transparent_30%),radial-gradient(circle_at_top_left,rgba(14,165,233,0.10),transparent_24%),linear-gradient(to_bottom,#f8fafc,#eef4ff)]">
        {mode === "public" && <PublicHeader onNavigate={setPublicView} />}

        <main className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-6 md:px-6 md:py-10">
          {mode === "public" && (
            <>
              {publicView === "home" && <CompetitionsHub onOpenCompetition={() => setPublicView("competition")} onOpenLeaderboard={() => setPublicView("leaderboard")} />}
              {publicView === "competition" && <CompetitionPage onSubmit={() => setPublicView("submit")} onGoDashboard={() => setPublicView("dashboard")} onLeaderboard={() => setPublicView("leaderboard")} />}
              {publicView === "submit" && <SubmissionPage />}
              {publicView === "dashboard" && <ParticipantDashboard />}
              {publicView === "leaderboard" && <LeaderboardPage />}
            </>
          )}

          {mode === "judge" && <JudgePanel />}
          {mode === "admin" && <AdminPanel />}
        </main>

        <div className="border-t border-white/10 bg-black/70 backdrop-blur">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 md:flex-row md:items-center md:justify-between md:px-6">
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.18em] text-zinc-500">Prototype mode switch</div>
              <div className="text-sm text-zinc-400">Внутренние экраны судьи и администратора вынесены в отдельный preview-режим и не видны участнику.</div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => setMode("public")} variant={mode === "public" ? "default" : "outline"} className={mode === "public" ? "rounded-2xl bg-orange-500 text-black hover:bg-orange-400" : "rounded-2xl border-white/10 bg-transparent text-white"}><User className="mr-2 h-4 w-4" />Participant UX</Button>
              <Button onClick={() => setMode("judge")} variant={mode === "judge" ? "default" : "outline"} className={mode === "judge" ? "rounded-2xl bg-orange-500 text-black hover:bg-orange-400" : "rounded-2xl border-white/10 bg-transparent text-white"}><Gavel className="mr-2 h-4 w-4" />Judge</Button>
              <Button onClick={() => setMode("admin")} variant={mode === "admin" ? "default" : "outline"} className={mode === "admin" ? "rounded-2xl bg-orange-500 text-black hover:bg-orange-400" : "rounded-2xl border-white/10 bg-transparent text-white"}><Shield className="mr-2 h-4 w-4" />Admin</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
