import {useEffect,useState} from 'react';
import {Download} from 'lucide-react';
import {Button} from '@/components/ui/button';
type InstallPrompt=Event&{prompt:()=>Promise<void>;userChoice:Promise<{outcome:string}>};
export function InstallApp(){
 const [prompt,setPrompt]=useState<InstallPrompt|null>(null);
 useEffect(()=>{const listener=(event:Event)=>{event.preventDefault();setPrompt(event as InstallPrompt);};window.addEventListener('beforeinstallprompt',listener);return()=>window.removeEventListener('beforeinstallprompt',listener);},[]);
 if(!prompt)return null;
 return <Button variant="outline" size="sm" onClick={async()=>{await prompt.prompt();await prompt.userChoice;setPrompt(null);}}><Download/>Install Aegis</Button>;
}