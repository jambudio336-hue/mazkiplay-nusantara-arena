import { createSafeId } from "./ids";

export type LanPacket =
  | { type: "hello"; playerId: string; heroId: string; name: string }
  | { type: "state"; playerId: string; heroId: string; x: number; y: number; hp: number }
  | { type: "hit"; targetId: string; damage: number }
  | { type: "leave"; playerId: string };

export class LanRoom {
  readonly playerId = createSafeId();
  readonly host: boolean;
  private pc: RTCPeerConnection;
  private channel?: RTCDataChannel;
  onPacket?: (packet: LanPacket) => void;
  private readyCallback?: () => void;
  set onReady(callback: (() => void) | undefined) { this.readyCallback = callback; if (this.connected) callback?.(); }
  get onReady() { return this.readyCallback; }
  onClose?: () => void;

  private constructor(host: boolean, pc: RTCPeerConnection) {
    this.host = host; this.pc = pc;
    pc.ondatachannel = e => this.attach(e.channel);
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === "connected") this.readyCallback?.();
      if (["failed", "closed", "disconnected"].includes(pc.connectionState)) this.onClose?.();
    };
  }
  private attach(channel: RTCDataChannel) {
    this.channel = channel;
    channel.onmessage = e => {
      try { this.onPacket?.(JSON.parse(String(e.data)) as LanPacket); } catch { /* ignore malformed packets */ }
    };
    channel.onopen = () => this.onReady?.();
  }
  private static async gathered(pc: RTCPeerConnection) {
    if (pc.iceGatheringState === "complete") return;
    await new Promise<void>(resolve => {
      const timeout = window.setTimeout(resolve, 12000);
      pc.addEventListener("icegatheringstatechange", () => {
        if (pc.iceGatheringState === "complete") { clearTimeout(timeout); resolve(); }
      });
    });
  }
  static async createHost() {
    const pc = new RTCPeerConnection({ iceServers: [] });
    const room = new LanRoom(true, pc);
    room.attach(pc.createDataChannel("nusantara-arena", { ordered: true }));
    await pc.setLocalDescription(await pc.createOffer());
    await LanRoom.gathered(pc);
    return { room, offer: JSON.stringify(pc.localDescription) };
  }
  static async join(offerText: string) {
    const offer = JSON.parse(offerText) as RTCSessionDescriptionInit;
    if (offer.type !== "offer" || !offer.sdp) throw new Error("Kode room tidak valid.");
    const pc = new RTCPeerConnection({ iceServers: [] });
    const room = new LanRoom(false, pc);
    await pc.setRemoteDescription(offer);
    await pc.setLocalDescription(await pc.createAnswer());
    await LanRoom.gathered(pc);
    return { room, answer: JSON.stringify(pc.localDescription) };
  }
  async acceptAnswer(answerText: string) {
    const answer = JSON.parse(answerText) as RTCSessionDescriptionInit;
    if (answer.type !== "answer" || !answer.sdp) throw new Error("Jawaban room tidak valid.");
    await this.pc.setRemoteDescription(answer);
  }
  get connected() { return this.pc.connectionState === "connected" && this.channel?.readyState === "open"; }
  send(packet: LanPacket) {
    if (this.channel?.readyState === "open") this.channel.send(JSON.stringify(packet));
  }
  close() { this.send({ type: "leave", playerId: this.playerId }); this.channel?.close(); this.pc.close(); }
}
