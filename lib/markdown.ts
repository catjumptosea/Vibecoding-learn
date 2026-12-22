import { createReadStream, promises as fs } from 'node:fs'
import path from 'node:path'
import { cache } from 'react'
import { compileMDX } from 'next-mdx-remote/rsc'
import GithubSlugger from 'github-slugger'
import { type Element, type Text } from 'hast'
import rehypeAutolinkHeadings from 'rehype-autolink-headings'
import rehypeCodeTitles from 'rehype-code-titles'
import rehypeKatex from 'rehype-katex'
import rehypePrism from 'rehype-prism-plus'
import rehypeSlug from 'rehype-slug'
import remarkGfm from 'remark-gfm'
import { type Node } from 'unist'
import { visit } from 'unist-util-visit'

import { components } from '@/lib/components'
import { PageRoutes } from '@/lib/pageroutes'
import { GitHubLink } from '@/settings/navigation'
import { Settings } from '@/types/settings'

declare module 'hast' {
  interface Element {
    raw?: string
  }
}

interface MdxHeaders {
  description: string
  keywords: string
  title: string
}

async function parseMdx<Frontmatter>(rawMdx: string) {
  return await compileMDX<Frontmatter>({
    source: rawMdx,
    options: {
      parseFrontmatter: true,
      mdxOptions: {
        rehypePlugins: [
          prefixBasePath,
          preCopy,
          rehypeCodeTitles,
          rehypeKatex,
          rehypePrism,
          rehypeSlug,
          rehypeAutolinkHeadings,
          postCopy,
          nestedOrderedListStyle,
        ],
        remarkPlugins: [remarkGfm],
      },
    },
    components,
  })
}

const documentPath = (slug: string) => {
  return Settings.gitload
    ? `${GitHubLink.href}/raw/main/contents/docs/${slug}/index.mdx`
    : path.join(process.cwd(), '/contents/docs/', `${slug}/index.mdx`)
}

const getDocumentPath = (() => {
  const cache = new Map<string, string>()

  return (slug: string) => {
    if (!cache.has(slug)) {
      cache.set(slug, documentPath(slug))
    }
    return cache.get(slug)!
  }
})()

export const getDocument = cache(async (slug: string) => {
  try {
    const contentPath = getDocumentPath(slug)

    let mdx = ''
    let lastUpdated: string | null = null

    if (Settings.gitload) {
      const response = await fetch(contentPath)

      if (!response.ok) {
        throw new Error(`Failed to fetch content`)
      }

      mdx = await response.text()
      lastUpdated = response.headers.get('Last-Modified') ?? null
    } else {
      mdx = await fs.readFile(contentPath, 'utf-8')

      const stats = await fs.stat(contentPath)
      lastUpdated = stats.mtime.toISOString()
    }

    const parsedMdx = await parseMdx<MdxHeaders>(mdx)
    const tocs = await getTable(slug)

    return {
      frontmatter: parsedMdx.frontmatter,
      content: parsedMdx.content,
      tocs,
      lastUpdated,
    }
  } catch (err) {
    console.error(err)
    return null
  }
})

const headingsRegex = /^(#{2,4})\s(.+)$/gm

export async function getTable(
  slug: string
): Promise<{ level: number; text: string; href: string }[]> {
  const extractedHeadings: {
    level: number
    text: string
    href: string
  }[] = []

  let mdx = ''
  if (Settings.gitload) {
    const contentPath = `${GitHubLink.href}/raw/main/contents/docs/${slug}/index.mdx`
    try {
      const response = await fetch(contentPath)
      if (!response.ok) {
        throw new Error(`Failed to fetch content from GitHub: ${response.statusText}`)
      }
      mdx = await response.text()
    } catch (error) {
      console.error('Error fetching content from GitHub:', error)
      return []
    }
  } else {
    const contentPath = path.join(process.cwd(), '/contents/docs/', `${slug}/index.mdx`)
    try {
      const stream = createReadStream(contentPath, { encoding: 'utf-8' })
      for await (const chunk of stream) {
        mdx += chunk
      }
    } catch (error) {
      console.error('Error reading local file:', error)
      return []
    }
  }

  headingsRegex.lastIndex = 0

  let match = headingsRegex.exec(mdx)
  const slugger = new GithubSlugger()

  while (match !== null) {
    const level = match[1].length
    const text = match[2].trim()

    extractedHeadings.push({
      level,
      text,
      href: `#${slugger.slug(text)}`,
    })

    match = headingsRegex.exec(mdx)
  }

  return extractedHeadings
}

const pathIndexMap = new Map(PageRoutes.map((route, index) => [route.href, index]))

export function getPreviousNext(path: string) {
  const index = pathIndexMap.get(`/${path}`)

  if (index === undefined || index === -1) {
    return { prev: null, next: null }
  }

  const prev = index > 0 ? PageRoutes[index - 1] : null
  const next = index < PageRoutes.length - 1 ? PageRoutes[index + 1] : null

  return { prev, next }
}

const prefixBasePath = () => (tree: Node) => {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || ''
  if (!basePath) return

  visit(tree, 'element', (node: Element) => {
    const props = node.properties
    if (!props) return

    if (node.tagName === 'img' && typeof props.src === 'string') {
      if (props.src.startsWith('/') && !props.src.startsWith('//')) {
        props.src = `${basePath}${props.src}`
      }
    }

    if (node.tagName === 'a' && typeof props.href === 'string') {
      if (props.href.startsWith('/') && !props.href.startsWith('//')) {
        props.href = `${basePath}${props.href}`
      }
    }
  })
}

const preCopy = () => (tree: Node) => {
  visit(tree, 'element', (node: Element) => {
    if (node.tagName === 'pre') {
      const [codeEl] = node.children as Element[]
      if (codeEl?.tagName === 'code') {
        const textNode = codeEl.children?.[0] as Text
        node.raw = textNode?.value || ''
      }
    }
  })
}

const postCopy = () => (tree: Node) => {
  visit(tree, 'element', (node: Element) => {
    if (node.tagName === 'pre' && node.raw) {
      node.properties = node.properties || {}
      node.properties.raw = node.raw
    }
  })
}

const nestedOrderedListStyle = () => (tree: Node) => {
  visit(tree, 'element', (node: Element) => {
    if (node.tagName !== 'ol') return

    for (const child of node.children) {
      if (child.type !== 'element' || child.tagName !== 'li') continue
      for (const childNode of child.children) {
        if (childNode.type === 'element' && childNode.tagName === 'ol') {
          Object.assign(childNode.properties ?? {}, { type: 'a' })
        }
      }
    }
  })
}
