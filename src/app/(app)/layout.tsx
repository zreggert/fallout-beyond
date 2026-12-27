import { SiteHeader } from './_components/site-header'
export default function AppLayout({ children }: LayoutProps<'/'>) {
  return (
    <div className="flex flex-1 flex-col bg-zinc-950">
      <SiteHeader />
      {children}
    </div>
  )
}
