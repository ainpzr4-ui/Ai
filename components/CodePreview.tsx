"use client";

import { useMemo } from "react";
import { Monitor } from "lucide-react";

type Props = { code: string; language: string };

export default function CodePreview({ code, language }: Props) {
  const preview = useMemo(() => {
    if (["HTML", "HTML/CSS"].includes(language) || /<!doctype|<html|<head|<body/i.test(code)) {
      return code;
    }
    if (language === "JavaScript" || language === "React" || language === "Next.js" || language === "TypeScript") {
      if (language === "React" || language === "Next.js" || language === "TypeScript") {
        const component = code
          .replace(/import[\s\S]*?;\n?/g, "")
          .replace(/export\s+default\s+function\s+/, "function ")
          .replace(/export\s+default\s+/, "");
        const nameMatch = component.match(/function\s+([A-Za-z0-9_]+)/);
        const functionName = nameMatch?.[1] ?? "App";
        const escaped = component.replace(/<script/gi, "<script").replace(/<\/script/gi, "<\\/script");
        return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><script src="https://unpkg.com/react@18/umd/react.production.min.js"></script><script src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script><script src="https://unpkg.com/@babel/standalone/babel.min.js"></script><style>body{margin:0;font-family:system-ui,sans-serif;background:#f8fafc;color:#0f172a}.preview{min-height:100vh;padding:24px}</style></head><body><main class="preview" id="root"></main><script type="text/babel" data-presets="react,typescript">${escaped}\nReactDOM.createRoot(document.getElementById("root")).render(React.createElement(${functionName}));</script></body></html>`;
      }
      const escaped = code.replace(/<script/gi, "<script").replace(/<\/script/gi, "<\\/script");
      return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;font-family:system-ui,sans-serif;background:#f8fafc;color:#0f172a}.preview{min-height:100vh;padding:24px}</style></head><body><main class="preview" id="root"></main><script>${escaped}</script></body></html>`;
    }
    return "";
  }, [code, language]);

  if (!preview) {
    return (
      <div className="flex min-h-72 items-center justify-center p-8 text-center">
        <div><Monitor className="mx-auto mb-3 text-slate-500" /><p className="text-sm text-slate-400">Preview is available for HTML/CSS, JavaScript, React, Next.js, and TypeScript.</p></div>
      </div>
    );
  }
  return <iframe title="Code preview" sandbox="allow-scripts" className="h-[32rem] w-full border-0 bg-white" srcDoc={preview} />;
}
