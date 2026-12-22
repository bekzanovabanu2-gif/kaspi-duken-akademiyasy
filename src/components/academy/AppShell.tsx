import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { BookOpen, CalendarDays, CheckSquare, FolderClosed, Home, PenSquare, UserRound } from "lucide-react";
import { useAcademy } from "@/lib/academy";
import { useAdmin } from "@/lib/cloud-content";
import { cn } from "@/lib/utils";
const nav=[{to:"/",label:"Басты бет",icon:Home},{to:"/lessons",label:"Сабақтар",icon:BookOpen},{to:"/practice",label:"Практика",icon:CheckSquare},{to:"/materials",label:"Материалдар",icon:FolderClosed},{to:"/student-login",label:"Оқушы кабинеті",icon:UserRound}] as const;
export function Disclaimer({className}:{className?:string}){return <p className={cn("text-xs leading-relaxed text-muted-foreground",className)}>Бұл — тәуелсіз оқу жобасы. Kaspi.kz компаниясымен ресми байланысы жоқ.</p>}
export function AppShell({children}:{children:ReactNode}){
 const s=useAcademy(),auth=useAdmin(),path=useRouterState({select:r=>r.location.pathname});
 useEffect(()=>{document.documentElement.dataset["accent"]=s.settings.accent},[s.settings.accent]);
 const active=(to:string)=>to==="/"?path==="/":path.startsWith(to);
 return <div className="min-h-screen bg-background">
  <header className="mobile-topbar"><Link to="/" className="mobile-brand"><span className="mobile-monogram">КА</span><span>Каспий Академия</span></Link><div className="flex items-center gap-2">{auth.admin&&<Link to="/admin" aria-label="Басқару" className="mobile-admin"><PenSquare size={17}/></Link>}<Link to="/settings" aria-label="Профиль" className="mobile-profile"><UserRound size={18}/></Link></div></header>
  <aside className="desktop-sidebar"><Link to="/" className="desktop-brand"><span className="mobile-monogram">КА</span><span>Каспий<br/>Академия</span></Link><nav className="desktop-nav">{nav.map(n=><Link key={n.to} to={n.to} className={cn("desktop-nav-link",active(n.to)&&"is-active")}><n.icon size={18}/>{n.label}</Link>)}</nav>{auth.admin&&<div className="desktop-admin-links"><Link to="/schedule"><CalendarDays size={18}/>Сабақ кестесі</Link><Link to="/admin"><PenSquare size={18}/>Басқару</Link></div>}<Disclaimer className="px-3"/></aside>
  <main className="academy-main"><div className="academy-content">{children}</div></main>
  <nav className="bottom-nav">{nav.map(n=><Link key={n.to} to={n.to} className={cn("bottom-nav-item",active(n.to)&&"is-active")}><n.icon size={25} strokeWidth={active(n.to)?2.5:1.8}/><span>{n.label}</span></Link>)}</nav>
 </div>
}