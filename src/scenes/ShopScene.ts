import Phaser from "phaser";
import { HEROES } from "../data/heroes";
import { SKINS } from "../data/skins";
import { sb } from "../lib/supabase";
import { buyLocalHero, buyLocalSkin, getLocalProgress, upgradeLocalSkill } from "../lib/localProgress";

type ShopTab = "heroes" | "skins" | "upgrades";
export class ShopScene extends Phaser.Scene {
  private tab:ShopTab="heroes";
  private panel?:Phaser.GameObjects.Container;
  private balance?:Phaser.GameObjects.Text;
  constructor(){super("Shop");}
  async create(){
    const {width:w,height:h}=this.scale;
    this.add.rectangle(w/2,h/2,w,h,0x080d12,0.98);
    this.add.text(28,20,"NUSANTARA MARKET",{fontSize:"25px",color:"#e8b24a",fontStyle:"bold"});
    this.balance=this.add.text(w/2,29,"COIN: --",{fontSize:"13px",color:"#35d07f"}).setOrigin(0.5);
    this.add.text(w-28,25,"TUTUP",{fontSize:"14px",color:"#8ca4b2"}).setOrigin(1,0.5).setInteractive().on("pointerdown",()=>this.scene.stop());
    this.add.text(30,65,"HERO",{fontSize:"14px",color:"#fff",backgroundColor:"#263746",padding:{x:14,y:9}}).setInteractive().on("pointerdown",()=>this.render("heroes"));
    this.add.text(120,65,"SKIN",{fontSize:"14px",color:"#fff",backgroundColor:"#263746",padding:{x:14,y:9}}).setInteractive().on("pointerdown",()=>this.render("skins"));
    this.add.text(205,65,"UPGRADE SKILL",{fontSize:"14px",color:"#fff",backgroundColor:"#72552a",padding:{x:14,y:9}}).setInteractive().on("pointerdown",()=>this.render("upgrades"));
    await this.refreshBalance();
    this.render("heroes");
  }
  private async refreshBalance(){
    if(!sb){this.balance?.setText("COIN OFFLINE: "+getLocalProgress().coins.toLocaleString("id-ID"));return;}
    const {data:{user}}=await sb.auth.getUser();
    if(!user){this.balance?.setText("LOGIN UNTUK MENYIMPAN PROGRES");return;}
    const {data}=await sb.from("profiles").select("coins").eq("id",user.id).single();
    this.balance?.setText("COIN: "+Number(data?.coins??0).toLocaleString("id-ID"));
  }
  private render(tab:ShopTab){
    this.tab=tab;this.panel?.destroy();this.panel=this.add.container(0,0);
    const {width:w,height:h}=this.scale;
    if(tab==="upgrades"){
      const cols=4,cw=Math.min(310,(w-100)/4-12),ch=190;
      HEROES.forEach((hero,i)=>{
        const col=i%cols,row=Math.floor(i/cols),x=45+col*(cw+12),y=112+row*(ch+12);
        if(y+ch>h-12)return;
        this.panel!.add(this.add.rectangle(x+cw/2,y+ch/2,cw,ch,0x18232c).setStrokeStyle(1,0x72552a));
        this.panel!.add(this.add.text(x+cw/2,y+19,hero.name,{fontSize:"13px",color:hero.exclusive?"#ffd700":"#fff",fontStyle:"bold"}).setOrigin(0.5));
        hero.skills.forEach((skill,slot)=>{
          const b=this.add.text(x+cw/2,y+58+slot*42,`UPGRADE ${slot+1} · ${skill.name} · 500 × level²`,{fontSize:"10px",color:"#101820",backgroundColor:"#e8b24a",padding:{x:7,y:7}}).setOrigin(0.5).setInteractive();
          b.on("pointerdown",async()=>{
            if(!sb){const result=upgradeLocalSkill(hero.id,slot);b.setText(result==="ok"?"UPGRADE BERHASIL":result==="poor"?"COIN KURANG":result==="max"?"LEVEL MAKS":"HERO TERKUNCI");this.refreshBalance();return;}
            b.disableInteractive();b.setText("MEMPROSES...");
            const {data:{user}}=await sb.auth.getUser();
            if(!user){b.setText("LOGIN DULU");return;}
            const {data,error}=await sb.functions.invoke("skill-upgrade",{body:{heroId:hero.id,skillSlot:slot}});
            b.setText(data?.ok?`LEVEL ${data.level} · -${Number(data.cost).toLocaleString("id-ID")}`:data?.reason==="poor"?"COIN KURANG":data?.reason==="max_level"?"LEVEL MAKS":data?.reason==="hero_locked"?"HERO TERKUNCI":error?"GAGAL":"TIDAK BERHASIL");
            await this.refreshBalance();
          });
          this.panel!.add(b);
        });
      });
      return;
    }
    const rows=tab==="heroes"?HEROES:SKINS;
    const cols=tab==="heroes"?6:4,cw=tab==="heroes"?Math.min(235,(w-90)/6-10):Math.min(300,(w-100)/4-12),ch=tab==="heroes"?150:190;
    rows.forEach((item:any,i:number)=>{
      const col=i%cols,row=Math.floor(i/cols),x=45+col*(cw+12),y=112+row*(ch+12);if(y+ch>h-25)return;
      this.panel!.add(this.add.rectangle(x+cw/2,y+ch/2,cw,ch,0x18232c).setStrokeStyle(1,0x344653));
      this.panel!.add(this.add.text(x+cw/2,y+25,item.name,{fontSize:"14px",color:item.exclusive?"#ffd700":"#fff",fontStyle:"bold",wordWrap:{width:cw-12},align:"center"}).setOrigin(0.5));
      const sub=tab==="heroes"?(item.faction+" · "+item.role):(item.rarity+" · "+item.description);
      this.panel!.add(this.add.text(x+cw/2,y+65,sub,{fontSize:"10px",color:"#8ca4b2",wordWrap:{width:cw-18},align:"center"}).setOrigin(0.5));
      const label=tab==="heroes"?(item.free?"GRATIS":(item.priceCoin??8000).toLocaleString("id-ID")+" COIN"):(item.tier==="free"?"GRATIS":item.tier==="premium"?"PREMIUM":item.priceCoin.toLocaleString("id-ID")+" COIN");
      const btn=this.add.text(x+cw/2,y+ch-28,label,{fontSize:"12px",color:"#0b1116",backgroundColor:item.tier==="premium"?"#9b79d0":"#e8b24a",padding:{x:12,y:8}}).setOrigin(0.5).setInteractive();
      btn.on("pointerdown",async()=>{
        if(!sb){const result=tab==="heroes"?buyLocalHero(item.id):buyLocalSkin(item.id);btn.setText(result==="ok"?"BERHASIL DIMILIKI":result==="owned"?"SUDAH DIMILIKI":result==="poor"?"COIN KURANG":result==="premium"?"SEGERA HADIR":"GAGAL");this.refreshBalance();return;}
        btn.disableInteractive();btn.setText("MEMPROSES...");
        const {data:{user}}=await sb.auth.getUser();if(!user){btn.setText("LOGIN DULU");return;}
        if(tab==="heroes"){
          if(item.free){btn.setText("HERO GRATIS");return;}
          const {data,error}=await sb.functions.invoke("shop-buy",{body:{heroId:item.id}});
          btn.setText(data?.ok?"BERHASIL DIBELI":data?.reason==="poor"?"COIN KURANG":data?.reason==="owned"?"SUDAH DIMILIKI":error?"GAGAL":"TIDAK BERHASIL");
        }else{
          if(item.tier==="premium"){btn.setText("SEGERA HADIR");return;}
          const {data,error}=await sb.functions.invoke("skin-buy",{body:{skinId:item.id}});
          btn.setText(data?.ok?"SKIN DIMILIKI":data?.reason==="poor"?"COIN KURANG":data?.reason==="owned"?"SUDAH DIMILIKI":error?"GAGAL":"TIDAK BERHASIL");
        }
        await this.refreshBalance();
      });
      this.panel!.add(btn);
    });
  }
}