'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast, { Toaster } from 'react-hot-toast';
import {
  LayoutDashboard,
  FolderKanban,
  Inbox,
  Wrench,
  Briefcase,
  Layers,
  UserCircle,
  LogOut,
  ExternalLink,
  Database,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import {
  ContactItem,
  ExperienceItem,
  ProfileItem,
  ProjectItem,
  ServiceItem,
  SkillGroupItem,
} from '@/lib/defaults';
import { Button } from '@/components/ui/button';
import ProjectsManager from './ProjectsManager';
import ContactsManager from './ContactsManager';
import SkillsManager from './SkillsManager';
import ExperienceManager from './ExperienceManager';
import ServicesManager from './ServicesManager';
import ProfileResumeManager from './ProfileResumeManager';

type TabKey =
  | 'overview'
  | 'projects'
  | 'leads'
  | 'skills'
  | 'experience'
  | 'services'
  | 'profile';

type DashboardClientProps = {
  initialProjects: ProjectItem[];
  initialSkills: SkillGroupItem[];
  initialExperiences: ExperienceItem[];
  initialServices: ServiceItem[];
  initialProfile: ProfileItem;
  initialContacts: ContactItem[];
  dbConnected: boolean;
  isSeeded: boolean;
};

export default function DashboardClient({
  initialProjects,
  initialSkills,
  initialExperiences,
  initialServices,
  initialProfile,
  initialContacts,
  dbConnected,
  isSeeded: initialIsSeeded,
}: DashboardClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>('overview');
  const [projects, setProjects] = useState(initialProjects);
  const [skills, setSkills] = useState(initialSkills);
  const [experiences, setExperiences] = useState(initialExperiences);
  const [services, setServices] = useState(initialServices);
  const [profile, setProfile] = useState(initialProfile);
  const [contacts, setContacts] = useState(initialContacts);
  const [isSeeded, setIsSeeded] = useState(initialIsSeeded);
  const [seeding, setSeeding] = useState(false);

  const newLeadsCount = contacts.filter((c) => c.status === 'NEW').length;

  async function handleSeed() {
    setSeeding(true);
    try {
      const res = await fetch('/api/seed', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Failed to seed database');
        return;
      }
      toast.success('Default portfolio data seeded into PostgreSQL!');
      setIsSeeded(true);
      router.refresh();
    } catch {
      toast.error('Failed to seed database');
    } finally {
      setSeeding(false);
    }
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.refresh();
  }

  const navItems: {
    key: TabKey;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { key: 'overview', label: 'Overview', icon: LayoutDashboard },
    {
      key: 'projects',
      label: 'Projects',
      icon: FolderKanban,
      badge: projects.length,
    },
    {
      key: 'leads',
      label: 'CRM Leads',
      icon: Inbox,
      badge: newLeadsCount > 0 ? newLeadsCount : undefined,
    },
    { key: 'skills', label: 'Skills', icon: Wrench, badge: skills.length },
    {
      key: 'experience',
      label: 'Experience',
      icon: Briefcase,
      badge: experiences.length,
    },
    { key: 'services', label: 'Services', icon: Layers, badge: services.length },
    { key: 'profile', label: 'Profile & Resume', icon: UserCircle },
  ];

  return (
    <div className='min-h-screen bg-[#080807] font-sans text-white'>
      <Toaster position='bottom-right' />

      <div className='mx-auto flex max-w-[1440px] flex-col lg:flex-row'>
        {/* Sidebar */}
        <aside className='flex flex-col justify-between border-b border-white/10 bg-[#0d0d0b] p-5 lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:border-b-0 lg:border-r'>
          <div>
            <div className='mb-6 flex items-center justify-between'>
              <div>
                <p className='text-[11px] font-bold uppercase tracking-[0.2em] text-lime-400'>
                  Portfolio CRM
                </p>
                <h1 className='text-lg font-extrabold tracking-tight'>
                  Control Center
                </h1>
              </div>
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  dbConnected ? 'bg-lime-400' : 'bg-amber-400'
                }`}
                title={dbConnected ? 'PostgreSQL Connected' : 'DB Disconnected'}
              />
            </div>

            <nav className='flex flex-row gap-1 overflow-x-auto pb-2 lg:flex-col lg:pb-0'>
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = tab === item.key;
                return (
                  <button
                    key={item.key}
                    type='button'
                    onClick={() => setTab(item.key)}
                    className={`flex shrink-0 items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-lime-400 text-[#080807]'
                        : 'text-white/70 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <span className='flex items-center gap-2.5'>
                      <Icon className='h-4 w-4' />
                      {item.label}
                    </span>
                    {item.badge !== undefined && (
                      <span
                        className={`ml-2 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          active
                            ? 'bg-[#080807]/15 text-[#080807]'
                            : 'bg-white/10 text-white/80'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className='mt-4 hidden space-y-2 border-t border-white/10 pt-4 lg:block'>
            <Link
              href='/'
              target='_blank'
              className='flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs font-semibold text-white/80 hover:border-lime-400/40 hover:text-lime-300'
            >
              <span>View Live Portfolio</span>
              <ExternalLink className='h-3.5 w-3.5' />
            </Link>
            <button
              type='button'
              onClick={handleLogout}
              className='flex w-full items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-medium text-white/55 hover:bg-red-500/10 hover:text-red-300'
            >
              <LogOut className='h-3.5 w-3.5' />
              Sign Out
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className='flex-1 p-5 sm:p-8'>
          {!dbConnected && (
            <div className='mb-6 flex items-start gap-3 rounded-2xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-200'>
              <AlertTriangle className='mt-0.5 h-5 w-5 shrink-0 text-amber-400' />
              <div>
                <p className='font-semibold'>PostgreSQL is not connected yet</p>
                <p className='mt-0.5 text-xs text-amber-200/80'>
                  Set <code className='font-mono'>DATABASE_URL</code> in{' '}
                  <code className='font-mono'>.env</code> and run{' '}
                  <code className='font-mono'>pnpm prisma db push</code> to
                  enable saving &amp; CRM leads. Currently showing fallback
                  portfolio data.
                </p>
              </div>
            </div>
          )}

          {dbConnected && !isSeeded && (
            <div className='mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-lime-400/30 bg-lime-400/10 p-4'>
              <div className='flex items-start gap-3'>
                <Database className='mt-0.5 h-5 w-5 shrink-0 text-lime-400' />
                <div>
                  <p className='text-sm font-semibold text-lime-200'>
                    Initialize your database with existing portfolio items
                  </p>
                  <p className='text-xs text-lime-200/75'>
                    Import your 5 projects, 6 skill groups, experience,
                    services, and profile into PostgreSQL in one click.
                  </p>
                </div>
              </div>
              <Button
                onClick={handleSeed}
                disabled={seeding}
                className='rounded-xl bg-lime-400 font-semibold text-[#080807] hover:bg-lime-300'
              >
                <Sparkles className='mr-1.5 h-4 w-4' />
                {seeding ? 'Seeding...' : 'Seed Default Data'}
              </Button>
            </div>
          )}

          {tab === 'overview' && (
            <div className='space-y-8'>
              <div className='flex flex-wrap items-center justify-between gap-4'>
                <div>
                  <h2 className='text-3xl font-extrabold tracking-tight'>
                    Welcome back, {profile.name.split(' ')[0]}
                    <span className='text-lime-400'>.</span>
                  </h2>
                  <p className='mt-1 text-sm text-white/55'>
                    Manage your portfolio projects, resume, skills, and client
                    leads from one place.
                  </p>
                </div>
                <div className='flex gap-2 lg:hidden'>
                  <Link
                    href='/'
                    target='_blank'
                    className='inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-3 py-2 text-xs font-semibold'
                  >
                    Live Site <ExternalLink className='h-3.5 w-3.5' />
                  </Link>
                  <Button
                    size='sm'
                    variant='ghost'
                    onClick={handleLogout}
                    className='text-red-300'
                  >
                    <LogOut className='h-4 w-4' />
                  </Button>
                </div>
              </div>

              {/* KPI Cards */}
              <div className='grid grid-cols-2 gap-4 md:grid-cols-4'>
                {[
                  {
                    label: 'Projects',
                    value: projects.length,
                    action: () => setTab('projects'),
                  },
                  {
                    label: 'New Leads',
                    value: newLeadsCount,
                    highlight: newLeadsCount > 0,
                    action: () => setTab('leads'),
                  },
                  {
                    label: 'Total Contacts',
                    value: contacts.length,
                    action: () => setTab('leads'),
                  },
                  {
                    label: 'Skill Groups',
                    value: skills.length,
                    action: () => setTab('skills'),
                  },
                ].map((stat) => (
                  <button
                    key={stat.label}
                    type='button'
                    onClick={stat.action}
                    className='rounded-2xl border border-white/10 bg-[#11110f] p-5 text-left transition-colors hover:border-lime-400/40'
                  >
                    <p className='text-xs font-medium uppercase tracking-wider text-white/50'>
                      {stat.label}
                    </p>
                    <p
                      className={`mt-2 text-3xl font-extrabold tabular-nums ${
                        stat.highlight ? 'text-lime-400' : 'text-white'
                      }`}
                    >
                      {stat.value}
                    </p>
                  </button>
                ))}
              </div>

              {/* Recent Leads + Quick Actions */}
              <div className='grid grid-cols-1 gap-6 lg:grid-cols-2'>
                <div className='rounded-2xl border border-white/10 bg-[#11110f] p-6'>
                  <div className='mb-4 flex items-center justify-between'>
                    <h3 className='font-bold'>Recent Leads</h3>
                    <button
                      type='button'
                      onClick={() => setTab('leads')}
                      className='text-xs font-semibold text-lime-400 hover:underline'
                    >
                      Open Inbox →
                    </button>
                  </div>
                  {contacts.length === 0 ? (
                    <p className='text-sm text-white/45'>
                      No contact submissions yet.
                    </p>
                  ) : (
                    <div className='space-y-3'>
                      {contacts.slice(0, 4).map((c) => (
                        <div
                          key={c.id}
                          className='flex items-center justify-between rounded-xl border border-white/10 bg-[#080807] px-4 py-3'
                        >
                          <div className='min-w-0 pr-3'>
                            <p className='truncate text-sm font-semibold'>
                              {c.name}
                            </p>
                            <p className='truncate text-xs text-white/50'>
                              {c.message}
                            </p>
                          </div>
                          <span className='shrink-0 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[10px] font-bold text-lime-300'>
                            {c.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className='rounded-2xl border border-white/10 bg-[#11110f] p-6'>
                  <h3 className='mb-4 font-bold'>Quick Actions</h3>
                  <div className='grid grid-cols-1 gap-2.5 sm:grid-cols-2'>
                    <Button
                      variant='outline'
                      onClick={() => setTab('projects')}
                      className='justify-start border-white/15 bg-[#080807] text-white hover:border-lime-400/40 hover:bg-lime-400/10'
                    >
                      <FolderKanban className='mr-2 h-4 w-4 text-lime-400' />
                      Upload New Project
                    </Button>
                    <Button
                      variant='outline'
                      onClick={() => setTab('profile')}
                      className='justify-start border-white/15 bg-[#080807] text-white hover:border-lime-400/40 hover:bg-lime-400/10'
                    >
                      <UserCircle className='mr-2 h-4 w-4 text-lime-400' />
                      Update Resume PDF
                    </Button>
                    <Button
                      variant='outline'
                      onClick={() => setTab('experience')}
                      className='justify-start border-white/15 bg-[#080807] text-white hover:border-lime-400/40 hover:bg-lime-400/10'
                    >
                      <Briefcase className='mr-2 h-4 w-4 text-lime-400' />
                      Add Experience
                    </Button>
                    <Button
                      variant='outline'
                      onClick={() => setTab('skills')}
                      className='justify-start border-white/15 bg-[#080807] text-white hover:border-lime-400/40 hover:bg-lime-400/10'
                    >
                      <Wrench className='mr-2 h-4 w-4 text-lime-400' />
                      Manage Skills
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'projects' && (
            <ProjectsManager projects={projects} onChange={setProjects} />
          )}
          {tab === 'leads' && (
            <ContactsManager contacts={contacts} onChange={setContacts} />
          )}
          {tab === 'skills' && (
            <SkillsManager skills={skills} onChange={setSkills} />
          )}
          {tab === 'experience' && (
            <ExperienceManager
              experiences={experiences}
              onChange={setExperiences}
            />
          )}
          {tab === 'services' && (
            <ServicesManager services={services} onChange={setServices} />
          )}
          {tab === 'profile' && (
            <ProfileResumeManager profile={profile} onChange={setProfile} />
          )}
        </main>
      </div>
    </div>
  );
}
