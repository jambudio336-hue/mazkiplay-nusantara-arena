import Phaser from "phaser";
import { HEROES } from "../data/heroes";
import { audio } from "../lib/audio";
import { announceHero } from "../lib/announcer";
import { sb } from "../lib/supabase";
import { getLocalProgress } from "../lib/localProgress";

export class HeroSelectScene extends Phaser.Scene {
  private picked = 0;
  constructor() { super("HeroSelect"); }
  async create(data: any) {
    const { width:w,height:h }=this.scale;
    this.add.rectangle(w/2,h/2,w,h,0x0b1116);
    this.add.text(28,18,"PILIH HERO NUSANTARA",{fontSize:"25px",color:"#e8b24a",fontStyle:"bold"});
    let owned=new Set<string>(getLocalProgress().ownedHeroes);
    if(!data?.offline && sb){ const {data:user}=await sb.auth.getUser(); if(user.user){ const {data:rows}=await sb.from("hero_owned").select("hero_id").eq("user_id",user.user.id); (rows??[]).forEach((r:any)=>owned.add(r.hero_id)); } }
    const freeIds=new Set(["wiro","gatotkaca","semar","petruk","gareng","arjuna"]);
    const cols=6, cardW=Math.min(235,(w-80)/cols-12), cardH=142;
    HEROES.forEach((hero,i)=>{
      const col=i%cols,row=Math.floor(i/cols),x=48+col*(cardW+12)+cardW/2,y=92+row*(cardH+12)+cardH/2;
      if(y+cardH/2>h-90)return;
      const unlocked=freeIds.has(hero.id)||owned.has(hero.id);
      const card=this.add.rectangle(x,y,cardW,cardH,unlocked?0x18232c:0x111820).setStrokeStyle(2,unlocked?0x2b3a46:0x765b31).setInteractive();
      this.add.circle(x-cardW/2+22,y-cardH/2+22,7,hero.color);
      this.add.text(x,y-40,hero.name,{fontSize:"14px",color:hero.exclusive?"#ffd700":"#fff",fontStyle:"bold",wordWrap:{width:cardW-16}}).setOrigin(0.5);
      this.add.text(x,y-10,hero.faction??hero.role,{fontSize:"11px",color:"#8ca4b2"}).setOrigin(0.5);
      this.add.text(x,y+28,unlocked?"TERSEDIA":(hero.priceCoin??8000).toLocaleString("id-ID")+" COIN",{fontSize:"12px",color:unlocked?"#35d07f":"#e8b24a"}).setOrigin(0.5);
      card.on("pointerdown",()=>{ audio.unlock();audio.sfx("tap"); if(!unlocked){this.add.text(w/2,h-65,"Hero terkunci. Beli dahulu di SHOP HERO.",{fontSize:"14px",color:"#e8b24a"}).setOrigin(0.5);return;} this.picked=i;announceHero(hero.name);card.setStrokeStyle(3,0xe8b24a); });
      if(i===0)card.setStrokeStyle(3,0xe8b24a);
    });
    this.add.text(w/2,h-30,"MULAI MATCH",{fontSize:"19px",color:"#0b1116",backgroundColor:"#e8b24a",padding:{x:30,y:12}}).setOrigin(0.5).setInteractive().on("pointerdown",()=>{audio.sfx("cast");this.scene.start("Match",{heroId:HEROES[this.picked].id,offline:!!data?.offline,lanRoom:data?.lanRoom});});
  }
}