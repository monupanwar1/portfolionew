'use client';

import { user } from '@/config/user';
import { ProfileItem } from '@/lib/defaults';
import { TextRoll } from '@/hooks/TextRoll';
import Link from 'next/link';

export default function SocialsNavigation({
  profile,
}: {
  profile?: ProfileItem;
}) {
  const socialsNavigationItems = [
    {
      name: 'Instagram',
      href: profile?.twitterUrl || user.socials.instagram,
    },
    {
      name: 'LinkedIn',
      href: profile?.linkedinUrl || user.socials.linkedin,
    },
    {
      name: 'GitHub',
      href: profile?.githubUrl || user.socials.github,
    },
  ];
  return (
    <section className='mt-4 font-sans'>
      <ul className='space-y-4'>
        {socialsNavigationItems.map((item) => (
          <li key={item.name}>
            <Link
              href={item.href}
              target='_blank'
              rel='noopener noreferrer'
              aria-label={`Visit my ${item.name} profile`}
              className='group relative flex cursor-pointer flex-col'
            >
              <div className='relative flex'>
                <TextRoll
                  center
                  className='text-neutral-700 transition-colors duration-200 hover:text-lime-600'
                >
                  {item.name}
                </TextRoll>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
