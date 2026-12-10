import prisma from '@/lib/db';
import {
  DEFAULT_EXPERIENCES,
  DEFAULT_PROFILE,
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  DEFAULT_SKILLS,
  ExperienceItem,
  ProfileItem,
  ProjectItem,
  ServiceItem,
  ServiceStackItem,
  SkillGroupItem,
} from '@/lib/defaults';

export type PortfolioData = {
  projects: ProjectItem[];
  skills: SkillGroupItem[];
  experiences: ExperienceItem[];
  services: ServiceItem[];
  profile: ProfileItem;
  dbConnected: boolean;
  isSeeded: boolean;
};

function mapFallbackProjects(): ProjectItem[] {
  return DEFAULT_PROJECTS.map((p, idx) => ({ ...p, id: `default-project-${idx}` }));
}

function mapFallbackSkills(): SkillGroupItem[] {
  return DEFAULT_SKILLS.map((s, idx) => ({ ...s, id: `default-skill-${idx}` }));
}

function mapFallbackExperiences(): ExperienceItem[] {
  return DEFAULT_EXPERIENCES.map((e, idx) => ({ ...e, id: `default-exp-${idx}` }));
}

function mapFallbackServices(): ServiceItem[] {
  return DEFAULT_SERVICES.map((s, idx) => ({ ...s, id: `default-service-${idx}` }));
}

export async function getPortfolioData(): Promise<PortfolioData> {
  if (!process.env.DATABASE_URL) {
    return {
      projects: mapFallbackProjects(),
      skills: mapFallbackSkills(),
      experiences: mapFallbackExperiences(),
      services: mapFallbackServices(),
      profile: DEFAULT_PROFILE,
      dbConnected: false,
      isSeeded: false,
    };
  }

  try {
    const [projects, skills, experiences, services, profile] = await Promise.all([
      prisma.project.findMany({ orderBy: [{ order: 'asc' }, { createdAt: 'desc' }] }),
      prisma.skillGroup.findMany({ orderBy: [{ order: 'asc' }, { createdAt: 'asc' }] }),
      prisma.experience.findMany({ orderBy: [{ order: 'asc' }, { createdAt: 'desc' }] }),
      prisma.service.findMany({ orderBy: [{ order: 'asc' }, { createdAt: 'asc' }] }),
      prisma.profile.findUnique({ where: { id: 'default' } }),
    ]);

    const isSeeded =
      projects.length > 0 ||
      skills.length > 0 ||
      experiences.length > 0 ||
      services.length > 0 ||
      Boolean(profile);

    return {
      projects: projects.length > 0 ? projects : mapFallbackProjects(),
      skills: skills.length > 0 ? skills : mapFallbackSkills(),
      experiences: experiences.length > 0 ? experiences : mapFallbackExperiences(),
      services:
        services.length > 0
          ? services.map((s) => ({
              id: s.id,
              number: s.number,
              title: s.title,
              description: s.description,
              stack: Array.isArray(s.stack) ? (s.stack as ServiceStackItem[]) : [],
              order: s.order,
            }))
          : mapFallbackServices(),
      profile: profile ?? DEFAULT_PROFILE,
      dbConnected: true,
      isSeeded,
    };
  } catch {
    return {
      projects: mapFallbackProjects(),
      skills: mapFallbackSkills(),
      experiences: mapFallbackExperiences(),
      services: mapFallbackServices(),
      profile: DEFAULT_PROFILE,
      dbConnected: false,
      isSeeded: false,
    };
  }
}

export async function seedPortfolioDefaults() {
  const [projectCount, skillCount, expCount, serviceCount, profile] = await Promise.all([
    prisma.project.count(),
    prisma.skillGroup.count(),
    prisma.experience.count(),
    prisma.service.count(),
    prisma.profile.findUnique({ where: { id: 'default' } }),
  ]);

  const ops: Promise<unknown>[] = [];

  if (projectCount === 0) {
    ops.push(prisma.project.createMany({ data: DEFAULT_PROJECTS }));
  }
  if (skillCount === 0) {
    ops.push(prisma.skillGroup.createMany({ data: DEFAULT_SKILLS }));
  }
  if (expCount === 0) {
    ops.push(prisma.experience.createMany({ data: DEFAULT_EXPERIENCES }));
  }
  if (serviceCount === 0) {
    ops.push(
      prisma.service.createMany({
        data: DEFAULT_SERVICES.map((s) => ({
          ...s,
          stack: s.stack,
        })),
      }),
    );
  }
  if (!profile) {
    ops.push(
      prisma.profile.create({
        data: DEFAULT_PROFILE,
      }),
    );
  }

  await Promise.all(ops);
}
