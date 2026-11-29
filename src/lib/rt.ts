import Phaser from "phaser";
import { sb } from "./supabase";

export interface Remote { id: string; x: number; y: number; hp: number; hero: string }

export class Room {
  ch: any = null;
  remotes = new Map<string, Remote>();
  onChange?: () => void;

  constructor(private matchId: string, private meId: string) {}

  async join() {
    if (!sb) return;
    this.ch = sb.channel(`match:${this.matchId}`, { config: { broadcast: { self: false }, presence: { key: this.meId } } });
    this.ch.on("broadcast", { event: "pos" }, ({ payload }: any) => {
      this.remotes.set(payload.id, payload);
      this.onChange?.();
    });
    this.ch.on("broadcast", { event: "hit" }, ({ payload }: any) => this.onHit?.(payload));
    this.ch.on("presence", { event: "leave" }, ({ key }: any) => { this.remotes.delete(key); this.onChange?.(); });
    await this.ch.subscribe(async (s: string) => {
      if (s === "SUBSCRIBED") await this.ch.track({ id: this.meId, at: Date.now() });
    });
  }

  onHit?: (p: { id: string; dmg: number }) => void;

  sendPos(x: number, y: number, hp: number, hero: string) {
    this.ch?.send({ type: "broadcast", event: "pos", payload: { id: this.meId, x: Math.round(x), y: Math.round(y), hp, hero } });
  }
  sendHit(id: string, dmg: number) {
    this.ch?.send({ type: "broadcast", event: "hit", payload: { id, dmg } });
  }
  async leave() { await this.ch?.unsubscribe(); this.remotes.clear(); }
}
