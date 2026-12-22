import { buttonVariants } from '@/components/ui/button'
import { PageRoutes } from '@/lib/pageroutes'
import { Link } from '@/lib/transition'

export default function Home() {
  return (
    <section className="flex min-h-[86.5vh] flex-col items-center justify-center px-2 py-8 text-center">
      <h1 className="mb-4 text-4xl font-bold sm:text-7xl">Vibecoding基础</h1>
      <p className="mb-8 max-w-150 text-foreground sm:text-base">
        面向零基础新手的 AI 编程实战课。从开发环境、Git 到前后端与安全，补齐必要基础，在动手实践中学会用 AI
        做出安全、可靠、可维护的产品。
      </p>

      <div className="flex items-center gap-5">
        <Link
          className={buttonVariants({ className: 'px-6', size: 'lg' })}
          href={`/docs${PageRoutes[0].href}`}
        >
          Get Started
        </Link>
      </div>
    </section>
  )
}
