import {useEffect,useState} from 'react';
import {Download,X} from 'lucide-react';
import {Button} from '@/components/ui/button';
type InstallPrompt=Event&{prompt:()=>Promise<void>;userChoice:Promise<{outcome:string}>};
export function InstallApp(){
 const [prompt,setPrompt]=useState<InstallPrompt|null>(null);
 const [help,setHelp]=useState(false);
 const [installed,setInstalled]=useState(false);
 useEffect(()=>{setInstalled(window.matchMedia('(display-mode: standalone)').matches);},[]);
 useEffect(()=>{const listener=(event:Event)=>{event.preventDefault();setPrompt(event as InstallPrompt);};window.addEventListener('beforeinstallprompt',listener);return()=>window.removeEventListener('beforeinstallprompt',listener);},[]);
 if(installed)return null;
 return <><Button variant="outline" size="sm" onClick={async()=>{if(!prompt){setHelp(true);return;}await prompt.prompt();await prompt.userChoice;setPrompt(null);}}><Download/>Install Aegis</Button>{help&&<div role="dialog" aria-modal="true" aria-label="Install Aegis" className="fixed inset-0 z-[100] bg-background text-foreground p-6 flex items-center justify-center"><div className="max-w-md w-full space-y-5"><div className="flex items-center justify-between"><h2 className="font-serif text-2xl">Install Aegis</h2><Button variant="ghost" size="icon" aria-label="Close installation help" onClick={()=>setHelp(false)}><X/></Button></div><p className="text-sm">iPhone or iPad: open the published app in Safari, tap Share, then Add to Home Screen.</p><p className="text-sm">Android: open the published app in Chrome, open its menu, then Install app or Add to Home screen.</p><p className="text-sm">Computer: use the install icon in Chrome or Edge’s address bar when available.</p><p className="text-xs text-muted-foreground">Installation is for the published app, not this preview. Internet is required to sign in and save your entries.</p></div></div>}</>;
}