import Phaser from "phaser";
import { byId, HEROES, type Hero } from "../data/heroes";
import { Hud } from "../ui/Hud";
import { MINION_INTERVAL, W, H } from "../game/constants";
import { sb } from "../lib/supabase";
import { Room } from "../lib/rt";
import { audio } from "../lib/audio";
import { announce } from "../lib/announcer";
import { getLocalSkillLevel } from "../lib/localProgress";
import { LanRoom } from "../lib/lanRoom";
import { createSafeId } from "../lib/ids";

interface Unit {
  g: Phaser.GameObjects.Container;
  hp: number;
  maxHp: number;
  team: number;
  atk: number;
  hero?: Hero;
  bot?: boolean;
  bar?: Phaser.GameObjects.Rectangle;
}

export class MatchScene extends Phaser.Scene {
  private me!: Unit;
  private units: Unit[] = [];
  private cores: Record<number, Unit> = {};
  private keys!: any;
  private stick = new Phaser.Math.Vector2();
  private stickBase?: Phaser.GameObjects.Arc;
  private stickKnob?: Phaser.GameObjects.Arc;
  private over = false;
  private timer = 0;
  private kills = 0;
  private deaths = 0;
  private streak = 0;
  private firstBlood = false;
  private lowWarn = 0;
  private matchId: string | null = null;
  private skillLevels: number[] = [0, 0, 0];

  private meId = createSafeId();
  private room?: Room;
  private lanRoom?: LanRoom;
  private lanRemote?: Unit;
  private lanRemoteId?: string;
  private lanRemoteHeroId?: string;
  private netAcc = 0;
  private remoteSprites = new Map<string, Phaser.GameObjects.Container>();

  constructor() { super("Match"); }

  create(data: any) {
    const hero = byId(data.heroId);
    if (data?.offline) this.skillLevels = [0,1,2].map(i => getLocalSkillLevel(hero.id, i));
    else void this.loadSkillUpgrades(hero.id);
    this.physics.world.setBounds(0, 0, W, H);
    this.cameras.main.setBounds(0, 0, W, H);
    this.add.rectangle(W / 2, H / 2, W, H, 0x12241c);
    this.drawLanes();

    this.cores[0] = this.spawnCore(150, H - 150, 0, 0x3f7fb5);
    this.cores[1] = this.spawnCore(W - 150, 150, 1, 0xd9482f);
    this.spawnTower(420, H - 420, 0);
    this.spawnTower(W - 420, 420, 1);

    this.lanRoom = data.lanRoom as LanRoom | undefined;
    const localTeam = this.lanRoom?.host === false ? 1 : 0;
    this.me = this.spawnHero(hero, localTeam, localTeam === 0 ? 250 : W - 250, localTeam === 0 ? H - 250 : 250, false);
    this.spawnBots(data.botSlots);
    if (this.lanRoom) this.setupLan();

    this.cameras.main.startFollow(this.me.g, true, 0.12, 0.12);
    this.cameras.main.zoom = 1;
    new Hud(this, hero.skills, (i) => this.cast(i));

    if (data.matchId) {
      this.matchId = data.matchId;
      const room = new Room(data.matchId, this.meId);
      this.room = room;
      room.onChange = () => this.syncRemotes();
      room.onHit = (p) => { if (p.id === this.meId) this.damage(this.me, p.dmg); };
      room.join();
    }

    this.setupStick();
    this.setupKeys();

    this.add.text(20, 20, "", { fontSize: "16px", color: "#fff" }).setScrollFactor(0).setName("clock").setDepth(60);
    this.time.addEvent({ delay: MINION_INTERVAL, loop: true, callback: () => this.spawnWave() });
    this.spawnWave();
    this.time.delayedCall(900, () => announce("welcome"));

    this.events.once("shutdown", () => {
      this.room?.leave();
      this.lanRoom?.close();
      this.lanRoom = undefined;
      this.room = undefined;
      this.remoteSprites.forEach((c) => c.destroy());
      this.remoteSprites.clear();
      audio.stopMusic();
    });
  }


  private setupLan() {
    const room = this.lanRoom!;
    room.onPacket = packet => {
      if (packet.type === "hello") {
        this.lanRemoteId = packet.playerId;
        this.lanRemoteHeroId = packet.heroId;
        if (!this.lanRemote) this.lanRemote = this.spawnHero(byId(packet.heroId), this.me.team === 0 ? 1 : 0, this.me.team === 0 ? W - 250 : 250, this.me.team === 0 ? 250 : H - 250, false);
      } else if (packet.type === "state") {
        this.lanRemoteId = packet.playerId;
        this.lanRemoteHeroId = packet.heroId;
        if (!this.lanRemote) this.lanRemote = this.spawnHero(byId(packet.heroId), this.me.team === 0 ? 1 : 0, packet.x, packet.y, false);
        this.lanRemote.g.setPosition(packet.x, packet.y);
        this.lanRemote.hp = Phaser.Math.Clamp(packet.hp, 0, this.lanRemote.maxHp);
        this.lanRemote.g.setAlpha(this.lanRemote.hp > 0 ? 1 : 0.3);
      } else if (packet.type === "hit" && packet.targetId === room.playerId) {
        this.damage(this.me, packet.damage);
      } else if (packet.type === "leave") {
        this.lanRemote?.g.destroy(); this.lanRemote = undefined;
      }
    };
    // Send hello only after the data channel is open; the earlier pre-open send was dropped.
    room.onReady = () => {
      room.send({ type: "hello", playerId: room.playerId, heroId: this.me.hero!.id, name: "Player" });
    };
    room.onClose = () => {
      this.add.text(this.scale.width / 2, 42, "KONEKSI TEMAN TERPUTUS", { fontSize: "14px", color: "#ff6b6b" }).setScrollFactor(0).setDepth(100);
    };
  }

  private spawnBots(slots?: { team: number; heroId: string }[]) {
    if (slots?.length) {
      slots.forEach((s, i) => {
        const x = s.team === 0 ? 200 + i * 20 : W - 220 - i * 20;
        const y = s.team === 0 ? H - 380 - i * 70 : 240 + i * 70;
        this.spawnHero(byId(s.heroId), s.team, x, y, true);
      });
      return;
    }
    for (let i = 0; i < 2; i++) this.spawnHero(HEROES[(i + 2) % HEROES.length], 0, 200, H - 380 - i * 90, true);
    for (let i = 0; i < 3; i++) this.spawnHero(HEROES[(i + 3) % HEROES.length], 1, W - 220, 220 + i * 90, true);
  }

  private drawLanes() {
    const g = this.add.graphics();
    g.fillStyle(0x1c3a2a, 1).fillRect(0, 0, W, H);
    g.fillStyle(0x2a5a3f, 1);
    g.fillTriangle(0, H, W, 0, W, 260);
    g.fillTriangle(0, H, 260, H, W, 0);
    g.lineStyle(46, 0x6f6a4a, 0.9).lineBetween(0, H, W, 0);
    for (let i = 0; i < 26; i++) {
      g.fillStyle(0x1f4a33, 1).fillCircle(Phaser.Math.Between(40, W - 40), Phaser.Math.Between(40, H - 40), Phaser.Math.Between(10, 26));
    }
  }

  private makeUnit(x: number, y: number, team: number, radius: number, color: number) {
    const c = this.add.container(x, y);
    const body = this.add.circle(0, 0, radius, color).setStrokeStyle(2, 0x0b1116);
    const bar = this.add.rectangle(0, -radius - 10, radius * 2, 5, 0x35d07f).setOrigin(0, 0.5);
    bar.x = -radius;
    c.add([body, bar]);
    this.physics.add.existing(c);
    return { g: c, bar } as any;
  }

  private spawnCore(x: number, y: number, team: number, color: number): Unit {
    const u = this.makeUnit(x, y, team, 34, color);
    u.hp = u.maxHp = 4000; u.team = team; u.atk = 0;
    this.units.push(u);
    return u;
  }

  private spawnTower(x: number, y: number, team: number) {
    const u = this.makeUnit(x, y, team, 22, 0x9a9a9a);
    u.hp = u.maxHp = 2200; u.team = team; u.atk = 110;
    this.units.push(u);
  }

  private spawnHero(hero: Hero, team: number, x: number, y: number, bot: boolean): Unit {
    const u = this.makeUnit(x, y, team, 18, hero.color);
    u.hp = u.maxHp = hero.hp; u.team = team; u.atk = hero.atk; u.hero = hero; u.bot = bot;
    this.units.push(u);
    return u;
  }

  private spawnWave() {
    for (const team of [0, 1]) {
      for (let i = 0; i < 3; i++) {
        const base = team === 0 ? { x: 200, y: H - 200 } : { x: W - 200, y: 200 };
        const u = this.makeUnit(base.x + Phaser.Math.Between(-40, 40), base.y + Phaser.Math.Between(-40, 40), team, 10, 0xcfc9a8);
        u.hp = u.maxHp = 380; u.team = team; u.atk = 32; u.bot = true;
        this.units.push(u);
      }
    }
  }

  private setupKeys() { this.keys = this.input.keyboard!.addKeys("W,A,S,D,ONE,TWO,THREE"); }

  private setupStick() {
    const { width } = this.scale;
    this.input.on("pointerdown", (p: Phaser.Input.Pointer) => {
      if (p.x > width * 0.55) return;
      this.stickBase = this.add.circle(p.x, p.y, 60, 0xffffff, 0.12).setScrollFactor(0).setDepth(60);
      this.stickKnob = this.add.circle(p.x, p.y, 26, 0xe8b24a, 0.5).setScrollFactor(0).setDepth(61);
    });
    this.input.on("pointermove", (p: Phaser.Input.Pointer) => {
      if (!this.stickBase || !p.isDown) return;
      const d = new Phaser.Math.Vector2(p.x - this.stickBase.x, p.y - this.stickBase.y).limit(60);
      this.stickKnob!.setPosition(this.stickBase.x + d.x, this.stickBase.y + d.y);
      this.stick.set(d.x / 60, d.y / 60);
    });
    this.input.on("pointerup", () => {
      this.stick.set(0, 0);
      this.stickBase?.destroy();
      this.stickKnob?.destroy();
      this.stickBase = this.stickKnob = undefined;
    });
  }

  private async loadSkillUpgrades(heroId: string) {
    if (!sb) return;
    const { data: { user } } = await sb.auth.getUser();
    if (!user) return;
    const { data } = await sb.from("hero_skill_upgrades").select("skill_slot,level").eq("user_id", user.id).eq("hero_id", heroId);
    (data ?? []).forEach((row: any) => { if (row.skill_slot >= 0 && row.skill_slot <= 2) this.skillLevels[row.skill_slot] = row.level; });
  }

  private cast(i: number) {
    if (this.over || !this.me.hero) return;
    const sk = this.me.hero.skills[i];
    const level = this.skillLevels[i] ?? 0;
    const power = Math.round(sk.power * (1 + level * 0.15) + this.me.atk * 0.25);
    const dir = this.stick.lengthSq() > 0 ? this.stick.clone().normalize() : new Phaser.Math.Vector2(1, 0);
    const p = this.me.g;
    audio.sfx("cast");

    if (sk.type === "dash") this.moveBy(this.me, dir.x * sk.range, dir.y * sk.range);
    if (sk.type === "heal") { this.me.hp = Math.min(this.me.maxHp, this.me.hp + power); return; }
    if (sk.type === "buff") {
      const bonus = power;
      this.me.atk += bonus;
      this.time.delayedCall(6000, () => { if (this.me?.atk) this.me.atk = Math.max(this.me.hero?.atk ?? 0, this.me.atk - bonus); });
      return;
    }

    const cx = p.x + dir.x * Math.min(100, sk.range * 0.35);
    const cy = p.y + dir.y * Math.min(100, sk.range * 0.35);
    const targets = sk.radius > 0
      ? this.units.filter(u => u.team !== this.me.team && u.hp > 0 && Phaser.Math.Distance.Between(cx, cy, u.g.x, u.g.y) <= Math.max(sk.radius, 55))
      : [this.nearestEnemy(p.x + dir.x * 100, p.y + dir.y * 100, this.me.team, sk.range)].filter(Boolean) as Unit[];
    targets.forEach(target => {
      this.damage(target, power);
      if (this.room) {
        const tid = [...this.remoteSprites.entries()].find(([, sprite]) => sprite === target.g)?.[0];
        if (tid) this.room!.sendHit(tid, power);
      }
      if (this.lanRoom && target === this.lanRemote && this.lanRemoteId) {
        this.lanRoom.send({ type: "hit", targetId: this.lanRemoteId, damage: power });
      }
    });

    const ring = this.add.circle(cx, cy, sk.radius || 26, 0xe8b24a, 0.35).setDepth(20);
    this.tweens.add({ targets: ring, alpha: 0, scale: 2, duration: 300, onComplete: () => ring.destroy() });
  }

  private nearestEnemy(x: number, y: number, team: number, range: number) {
    let best: Unit | null = null, bd = range;
    for (const u of this.units) {
      if (u.team === team || u.hp <= 0) continue;
      const d = Phaser.Math.Distance.Between(x, y, u.g.x, u.g.y);
      if (d < bd) { bd = d; best = u; }
    }
    return best;
  }

  private moveBy(u: Unit, dx: number, dy: number) {
    (u.g.body as Phaser.Physics.Arcade.Body).reset(u.g.x + dx, u.g.y + dy);
    this.clamp(u);
  }

  private clamp(u: Unit) {
    u.g.x = Phaser.Math.Clamp(u.g.x, 20, W - 20);
    u.g.y = Phaser.Math.Clamp(u.g.y, 20, H - 20);
  }

  private damage(target: Unit, amount: number) {
    target.hp -= amount;
    if (target.bar) target.bar.width = Math.max(0, (target.hp / target.maxHp) * 36);
    if (target.team !== this.me.team) audio.sfx("hit");
    if (target.hp <= 0) this.kill(target);
  }

  private kill(u: Unit) {
    if (u === this.cores[0] || u === this.cores[1]) {
      audio.sfx("core");
      announce(u === this.cores[0] ? "core" : "victory", true);
      return this.end(u.team === 1 ? 0 : 1);
    }
    if (u.bar && u.maxHp === 2200) { audio.sfx("tower"); announce("tower"); }
    u.hp = 0;
    u.g.setAlpha(0.25);

    if (u === this.me) {
      this.deaths++;
      this.streak = 0;
      this.cameras.main.shake(180, 0.006);
      this.time.delayedCall(5000, () => { u.hp = u.maxHp; u.g.setAlpha(1); u.g.setPosition(250, H - 250); });
      return;
    }

    if (u.hero && u.team !== this.me.team) {
      this.kills++;
      this.streak++;
      audio.sfx("kill");
      if (!this.firstBlood) { this.firstBlood = true; announce("firstblood", true); }
      else if (this.streak === 2) announce("double", true);
      else if (this.streak === 3) announce("triple", true);
      else if (this.streak === 4) announce("quad", true);
      else if (this.streak >= 5) announce("penta", true);
    }

    if (u.hero) {
      this.time.delayedCall(6000, () => {
        u.hp = u.maxHp; u.g.setAlpha(1);
        u.g.setPosition(u.team === 0 ? 200 : W - 200, u.team === 0 ? H - 300 : 300);
      });
    }
  }

  private syncRemotes() {
    if (!this.room) return;
    for (const [id, r] of this.room.remotes) {
      const existing = this.remoteSprites.get(id);
      const sprite = existing ?? this.makeUnit(r.x, r.y, 1, 18, 0x6fa8d0).g;
      if (!existing) this.remoteSprites.set(id, sprite);
      sprite.setAlpha(Phaser.Math.Clamp(r.hp / byId(r.hero).hp, 0.25, 1));
      this.tweens.add({ targets: sprite, x: r.x, y: r.y, duration: 90 });
    }
    for (const [id, c] of [...this.remoteSprites.entries()]) {
      if (!this.room.remotes.has(id)) { c.destroy(); this.remoteSprites.delete(id); }
    }
  }

  private end(winner: number) {
    if (this.over) return;
    this.over = true;
    const win = winner === 0;

    if (this.room) {
      const players = [{ userId: null, team: 0, kills: this.kills, deaths: this.deaths }];
      sb?.functions.invoke("match-end", { body: { matchId: this.matchId, winnerTeam: winner, players } }).catch(() => {});
      this.room.leave();
      this.room = undefined;
    }

    this.time.delayedCall(900, () => this.scene.start("Result", { win, kills: this.kills, deaths: this.deaths, offline: !this.room }));
  }

  update(_t: number, delta: number) {
    if (this.over) return;
    this.timer += delta;
    (this.children.getByName("clock") as Phaser.GameObjects.Text | null)?.setText(`${Math.floor(this.timer / 1000)}s`);

    let vx = this.stick.x, vy = this.stick.y;
    if (this.keys.A.isDown) vx -= 1;
    if (this.keys.D.isDown) vx += 1;
    if (this.keys.W.isDown) vy -= 1;
    if (this.keys.S.isDown) vy += 1;

    if (this.me.hp > 0 && (vx || vy)) {
      const v = new Phaser.Math.Vector2(vx, vy).normalize().scale(this.me.hero!.speed * (delta / 1000));
      (this.me.g.body as Phaser.Physics.Arcade.Body).reset(this.me.g.x + v.x, this.me.g.y + v.y);
      this.clamp(this.me);
    }

    if (this.me.hp > 0 && this.me.hp / this.me.maxHp < 0.25 && this.timer - this.lowWarn > 18000) {
      this.lowWarn = this.timer;
      audio.sfx("lowhp");
      announce("lowhp");
    }

    this.netAcc += delta;
    if (this.netAcc >= 80) {
      this.netAcc = 0;
      if (this.room) this.room.sendPos(this.me.g.x, this.me.g.y, this.me.hp, this.me.hero!.id);
      if (this.lanRoom?.connected) {
        this.lanRoom.send({
          type: "state",
          playerId: this.lanRoom.playerId,
          heroId: this.me.hero!.id,
          x: this.me.g.x,
          y: this.me.g.y,
          hp: this.me.hp,
        });
      }
    }

    for (const u of this.units) {
      if (!u.bot || u.hp <= 0) continue;
      const tgt = this.nearestEnemy(u.g.x, u.g.y, u.team, 220);
      if (tgt) {
        if (Phaser.Math.Distance.Between(u.g.x, u.g.y, tgt.g.x, tgt.g.y) > 34) {
          const dir = new Phaser.Math.Vector2(tgt.g.x - u.g.x, tgt.g.y - u.g.y).normalize().scale(70 * (delta / 1000));
          (u.g.body as Phaser.Physics.Arcade.Body).reset(u.g.x + dir.x, u.g.y + dir.y);
          this.clamp(u);
        } else if (u.hero && Math.random() < 0.03) {
          this.damage(tgt, u.atk);
        }
      } else {
        const core = this.cores[u.team === 0 ? 1 : 0];
        const dir = new Phaser.Math.Vector2(core.g.x - u.g.x, core.g.y - u.g.y).normalize().scale(60 * (delta / 1000));
        (u.g.body as Phaser.Physics.Arcade.Body).reset(u.g.x + dir.x, u.g.y + dir.y);
      }
    }

    if (this.timer > 8 * 60 * 1000) this.end(this.cores[0].hp > this.cores[1].hp ? 0 : 1);
  }
}
