import Phaser from "phaser";
import { HEROES } from "../data/heroes";
import { SKINS } from "../data/skins";
import { sb } from "../lib/supabase";

export class ShopScene extends Phaser.Scene {
  private tab:"heroes"|"skins"="heroes";
  private panel?:Phaser.GameObjects.Container;
  constructor(){super("Shop");}
  create(){
    const {width:w,height:h}=this.scale;
    this.add.rectangle(w/2,h/2,w,h,0x080d12,0.98);
    this.add.text(28,20,"NUSANTARA MARKET",{fontSize:"25px",color:"#e8b24a",fontStyle:"bold"});
    this.add.text(w-28,25,"TUTUP",{fontSize:"14px",color:"#8ca4b2"}).setOrigin(1,0.5).setInteractive().on("pointerdown",()=>this.scene.stop());
    this.add.text(30,65,"HERO",{fontSize:"15px",color:"#fff",backgroundColor:"#263746",padding:{x:16,y:9}}).setInteractive().on("pointerdown",()=>this.render("heroes"));
    this.add.text(125,65,"SKIN",{fontSize:"15px",color:"#fff",backgroundColor:"#263746",padding:{x:16,y:9}}).setInteractive().on("pointerdown",()=>this.render("skins"));
    this.render("heroes");
  }
  private render(tab:"heroes"|"skins"){
    this.tab=tab;this.panel?.destroy();this.panel=this.add.container(0,0);
    const {width:w,height:h}=this.scale;const rows=tab==="heroes"?HEROES:SKINS;
    const cols=tab==="heroes"?6:4, cw=tab==="heroes"?Math.min(235,(w-90)/6-10):Math.min(300,(w-100)/4-12), ch=tab==="heroes"?150:190;
    rows.forEach((item:any,i:number)=>{
      const col=i%cols,row=Math.floor(i/cols),x=45+col*(cw+12),y=120+row*(ch+12);if(y+ch>h-25)return;
      this.panel!.add(this.add.rectangle(x+cw/2,y+ch/2,cw,ch,0x18232c).setStrokeStyle(1,0x344653));
      const title=tab==="heroes"?item.name:item.name;
      this.panel!.add(this.add.text(x+cw/2,y+25,title,{fontSize:"14px",color:item.exclusive?"#ffd700":"#fff",fontStyle:"bold",wordWrap:{width:cw-12},align:"center"}).setOrigin(0.5));
      const sub=tab==="heroes"?(item.faction+" · "+item.role):(item.rarity+" · "+item.description);
      this.panel!.add(this.add.text(x+cw/2,y+65,sub,{fontSize:"10px",color:"#8ca4b2",wordWrap:{width:cw-18},align:"center"}).setOrigin(0.5));
      const label=tab==="heroes"?(item.free?"GRATIS":(item.priceCoin??8000).toLocaleString("id-ID")+" COIN"):(item.tier==="free"?"GRATIS":item.tier==="premium"?"PREMIUM":item.priceCoin.toLocaleString("id-ID")+" COIN");
      const btn=this.add.text(x+cw/2,y+ch-28,label,{fontSize:"12px",color:"#0b1116",backgroundColor:item.tier==="premium"?"#9b79d0":"#e8b24a",padding:{x:12,y:8}}).setOrigin(0.5).setInteractive();
      btn.on("pointerdown",async()=>{
        if(!sb){btn.setText("LOGIN DIBUTUHKAN");return;}
        btn.disableInteractive();btn.setText("MEMPROSES...");
        const {data:user}=await sb.auth.getUser();if(!user.user){btn.setText("LOGIN DULU");return;}
        if(tab==="heroes"){
          if(item.free){btn.setText("HERO GRATIS");return;}
          const {data,error}=await sb.functions.invoke("shop-buy",{body:{heroId:item.id}});
          btn.setText(data?.ok?"BERHASIL DIBELI":error?"GAGAL":data?.reason==="poor"?"COIN KURANG":data?.reason==="owned"?"SUDAH DIMILIKI":"GAGAL");
        }else{
          if(item.tier==="premium"){btn.setText("SEGERA HADIR");return;}
          const {data,error}=await sb.functions.invoke("skin-buy",{body:{skinId:item.id}});
          btn.setText(data?.ok?"SKIN DIMILIKI":data?.reason==="poor"?"COIN KURANG":data?.reason==="owned"?"SUDAH DIMILIKI":error?"GAGAL":"TIDAK BERHASIL");
        }
      });
      this.panel!.add(btn);
    });
  }
}