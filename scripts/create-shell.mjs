import fs from 'node:fs';
import {header,hero,progressPanel,catalogue,footer} from '../public/home.js';
const p={completed:0,percent:0,stages:Array.from({length:9},()=>({status:'empty',percent:0}))};
const staticSecurity = `<meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="base-uri 'none'; object-src 'none'; script-src 'self'; form-action 'self'; connect-src 'self'">`;
const html='<a class="skip" href="#main">Ir ao conteúdo</a><header id="header">'+header()+'</header><main id="main" tabindex="-1">'+hero(false)+progressPanel(p,false,'')+catalogue(-1,p)+'</main><footer id="footer">'+footer()+'</footer><div id="toast" role="status" aria-live="polite"></div>';
fs.writeFileSync('lib/shell.json',JSON.stringify({html}));
fs.writeFileSync('public/offline.html','<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">'+staticSecurity+'<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><title>Toolkit Digital Estratég.IA Pública</title><link rel="icon" href="/material/simbolo-purple.png"><link rel="stylesheet" href="/toolkit.css"><link rel="stylesheet" href="/access.css"><link rel="stylesheet" href="/editor.css"></head><body data-local-install="1">'+html+'<script type="module" src="/toolkit.js"></script></body></html>');
