import { i18n } from '@/lib/i18n';
import { defineI18nUI } from 'fumadocs-ui/i18n';
import Image from 'next/image';
import type { BaseLayoutProps, LinkItemType } from 'fumadocs-ui/layouts/shared';
import { appName, appTagline, externalLinks } from './shared';
import { getDictionary } from './dictionary';
import cccLogo from '@/public/ccc-logo.svg';

export const i18nUI = defineI18nUI(i18n, {
  en: {
    displayName: 'English',
  },
  zh: {
    displayName: '简体中文',
    'Search(search trigger)': '搜索文档',
    'Open Search(search trigger)(aria-label)': '搜索文档',
    'Search(search dialog)': '搜索文档',
    'No results found(search dialog)': '没有找到结果',
    'On this page(table of contents)': '目录',
    'No Headings(table of contents)': '没有标题',
    'Last updated on(page footer)': '最后更新于',
    'Choose a language(language switcher)': '切换语言',
    'Next Page(pagination)': '下一页',
    'Previous Page(pagination)': '上一页',
    'Toggle Theme(theme switcher)(aria-label)': '切换主题',
    'Edit on GitHub(edit page)': '在 GitHub 上编辑',
  },
});

export const logo = (
  <Image
    alt="CCC"
    src={cccLogo}
    width={22}
    height={22}
    className="size-[22px]"
    aria-label="CCC"
  />
);

export function baseOptions(locale: string, { showNavLinks = true }: { showNavLinks?: boolean } = {}): BaseLayoutProps {
  const t = getDictionary(locale).nav;

  const links: LinkItemType[] = [
    {
      type: 'main',
      url: `/${locale}/docs/getting-started/introduction`,
      text: t.docs,
    },
    /*{
      type: 'main',
      url: `/${locale}/blog`,
      text: t.blog,
    },*/
    {
      type: 'main',
      url: externalLinks.playground,
      text: t.playground,
      external: true,
    },
    {
      type: 'main',
      url: externalLinks.api,
      text: t.api,
      external: true,
    },
    {
      type: 'main',
      url: externalLinks.demo,
      text: t.demo,
      external: true,
    },
  ];

  return {
    nav: {
      title: (
        <>
          {logo}
          <span className="font-medium">{appName} - {appTagline}</span>
        </>
      ),
      url: `/${locale}`,
    },
    links: showNavLinks ? links : [],
    githubUrl: externalLinks.github,
  };
}
