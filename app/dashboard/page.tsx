import DashboardClient from '@/components/dashboard/DashboardClient';
import LoginGate from '@/components/dashboard/LoginGate';
import { isAdminPasswordConfigured, isAuthenticated } from '@/lib/auth';
import prisma from '@/lib/db';
import { ContactItem } from '@/lib/defaults';
import { getPortfolioData } from '@/lib/portfolio-data';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const authed = await isAuthenticated();

  if (!authed) {
    return <LoginGate passwordConfigured={isAdminPasswordConfigured()} />;
  }

  const portfolio = await getPortfolioData();
  let contacts: ContactItem[] = [];

  if (portfolio.dbConnected) {
    try {
      const rows = await prisma.contact.findMany({
        orderBy: { createdAt: 'desc' },
      });
      contacts = rows.map((r) => ({
        id: r.id,
        name: r.name,
        email: r.email,
        message: r.message,
        status: r.status,
        notes: r.notes,
        createdAt: r.createdAt.toISOString(),
      }));
    } catch {
      contacts = [];
    }
  }

  return (
    <DashboardClient
      initialProjects={portfolio.projects}
      initialSkills={portfolio.skills}
      initialExperiences={portfolio.experiences}
      initialServices={portfolio.services}
      initialProfile={portfolio.profile}
      initialContacts={contacts}
      dbConnected={portfolio.dbConnected}
      isSeeded={portfolio.isSeeded}
    />
  );
}
