"use client";
import dynamic from "next/dynamic";
const ModuleWorkbench=dynamic(()=>import("@/components/ModuleWorkbench"),{ssr:false,loading:()=> <div className="glass h-96 animate-pulse rounded-2xl"/>});
export default function AffiliatePage(){return <ModuleWorkbench module="affiliate" description="Create UTM-tagged destination links, keep your affiliate links in this browser, and track clicks when opening them from your list."/>;}
