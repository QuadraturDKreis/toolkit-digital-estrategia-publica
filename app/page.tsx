import shell from "../lib/shell.json";
export default function Home() {
 return <><div id="toolkit-shell" dangerouslySetInnerHTML={{__html:shell.html}} suppressHydrationWarning/><script type="module" src="/toolkit.js"/></>;
}
