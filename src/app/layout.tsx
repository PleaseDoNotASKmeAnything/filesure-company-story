import type { Metadata } from "next";
import type { ReactNode } from "react";
import localFont from "next/font/local";
import { storyCarouselInit } from "@/lib/story-carousel-init";
import "./globals.css";
import "./story-polish.css";

const geistMono = localFont({
  src: "./fonts/geist-mono-latin.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  adjustFontFallback: false,
  variable: "--font-geist-mono",
});

const themeInit = `(function(){
  var key='filesure-theme', root=document.documentElement, media=window.matchMedia('(prefers-color-scheme: dark)');
  function saved(){try{return localStorage.getItem(key)}catch(e){return null}}
  function sync(){
    var value=saved(), theme=value==='dark'||value==='light'?value:media.matches?'dark':'light';
    root.dataset.theme=theme;
    var input=document.getElementById('theme-switch');
    if(input)input.checked=theme==='dark';
  }
  sync();
  document.addEventListener('DOMContentLoaded',sync,{once:true});
  document.addEventListener('change',function(event){
    if(event.target.id!=='theme-switch')return;
    var theme=event.target.checked?'dark':'light';
    root.dataset.theme=theme;
    try{localStorage.setItem(key,theme)}catch(e){}
  });
  window.addEventListener('storage',function(event){if(event.key===key||event.key===null)sync()});
  media.addEventListener('change',function(){if(!saved())sync()});
})();`;

export const metadata: Metadata = {
  title: "Company Story | FileSure",
  description: "A clear, traceable view of company filing history.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={geistMono.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        <script dangerouslySetInnerHTML={{ __html: storyCarouselInit }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
