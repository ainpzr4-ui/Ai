"use client";
import dynamic from "next/dynamic";
const ModuleWorkbench=dynamic(()=>import("@/components/ModuleWorkbench"),{ssr:false,loading:()=> <div className="glass h-96 animate-pulse rounded-2xl"/>});
export default function CopyPage(){return <ModuleWorkbench module="copy" description="Write blog articles, ads, email campaigns, SEO copy, or social captions in English, Hindi, or Hinglish."/>;}
