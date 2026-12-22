"use client";
import dynamic from "next/dynamic";
const ModuleWorkbench = dynamic(() => import("@/components/ModuleWorkbench"), { ssr:false, loading:()=> <div className="glass h-96 animate-pulse rounded-2xl"/>});
export default function VideoPage() { return <ModuleWorkbench module="video" description="Plan a short video with a ready-to-record script, voiceover, stock footage keywords, and timestamped subtitle file content." />; }
