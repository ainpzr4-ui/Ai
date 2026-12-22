"use client";
import dynamic from "next/dynamic";
const ModuleWorkbench = dynamic(() => import("@/components/ModuleWorkbench"), { ssr: false, loading: () => <div className="glass h-96 animate-pulse rounded-2xl" /> });
export default function CodePage() { return <ModuleWorkbench module="code" description="Generate a useful starter for a website, app, software tool, or game. Review the code, then copy it or download it as a text file." />; }
