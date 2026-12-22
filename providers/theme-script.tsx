import Script from 'next/script'

export function ThemeScript() {
  const script = `(function(){try{var t=localStorage.getItem("theme");var dark=t==="dark"||t!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches;var root=document.documentElement;root.classList.add(dark?"dark":"light");root.style.colorScheme=dark?"dark":"light"}catch(e){}})()`

  return (
    <Script id="theme-script" strategy="beforeInteractive">
      {script}
    </Script>
  )
}
