"use client";
import dynamic from "next/dynamic";
const ModuleWorkbench=dynamic(()=>import("@/components/ModuleWorkbench"),{ssr:false,loading:()=> <div className="glass h-96 animate-pulse rounded-2xl"/>});
export default function SocialPage(){return <ModuleWorkbench module="social" description="Draft a platform-specific YouTube, Facebook, or Instagram post, then save it to your browser-local publishing queue."/>;}
