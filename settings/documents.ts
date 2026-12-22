import { type Paths } from '@/lib/pageroutes'

export const Documents: Paths[] = [
  {
    heading: '开篇',
    title: '引言',
    href: '/introduction',
  },
  {
    spacer: true,
  },
  {
    title: '掌握 Cursor',
    href: '/cursor',
    items: [
      {
        title: 'Cursor 简介与安装',
        href: '/introduction',
      },
      {
        title: '熟悉界面和工作区',
        href: '/interface',
      },
      {
        title: 'AI 编程核心：Chat',
        href: '/chat',
      },
      {
        title: 'Cursor Rules 规则',
        href: '/rules',
      },
    ],
  },
  {
    spacer: true,
  },
  {
    title: '基础知识',
    href: '/basics',
    items: [
      {
        title: 'AI时代下的开发环境',
        href: '/dev-environment',
        items: [
          {
            title: 'Node.js',
            href: '/node',
          },
          {
            title: 'Python',
            href: '/python',
          },
          {
            title: '安装 Git',
            href: '/git',
          },
        ],
      },
      {
        title: 'Git基础概念',
        href: '/git',
      },
      {
        title: 'AI时代下的前端核心概念',
        href: '/frontend',
        items: [
          {
            title: '什么是前端',
            href: '/what-is-frontend',
          },
          {
            title: '前端最重要的三个技术',
            href: '/technologies',
          },
          {
            title: '前端最重要的两个网站',
            href: '/websites',
          },
          {
            title: '前端的四个概念',
            href: '/concepts',
          },
        ],
      },
      {
        title: 'AI时代下的后端的核心概念',
        href: '/backend',
        items: [
          {
            title: '什么是后端',
            href: '/what-is-backend',
          },
          {
            title: '后端的四个概念',
            href: '/concepts',
          },
          {
            title: 'AI时代的后端实践',
            href: '/best-practices',
          },
        ],
      },
      {
        title: 'AI编程中的安全',
        href: '/security',
      },
    ],
  },
  {
    spacer: true,
  },
  {
    title: 'AI赋能下的前端开发：Next.js框架基础',
    href: '/nextjs',
    items: [
      {
        title: '框架基础与项目创建',
        href: '/framework',
      },
      {
        title: '项目结构与路由系统',
        href: '/routing',
      },
      {
        title: '组件与UI开发',
        href: '/components',
      },
      {
        title: 'Next.js后端能力',
        href: '/backend',
      },
      {
        title: '部署全栈项目',
        href: '/deployment',
      },
    ],
  },
]
