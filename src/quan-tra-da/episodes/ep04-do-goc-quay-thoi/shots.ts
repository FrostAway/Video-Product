import { FPS } from '../../series.config';
import type { Anchor } from '../../shared/shots';

type ShotStart = Anchor | { beat: string; at: 'word'; phrase: string; occurrence?: number };

interface Ep04ShotPlan {
  id: string;
  sceneId: 'scene1' | 'scene2' | 'scene3' | 'scene4';
  beatAnchor: string;
  intendedFraming: string;
  subject: string;
  note: string;
  start: ShotStart;
  plannedSfx?: readonly string[];
}

/** Starts are the source of truth; the following shot supplies each end. */
export const EP04_SHOT_PLAN: readonly Ep04ShotPlan[] = [
  {
    id: "S01", sceneId: "scene1",
    beatAnchor: "b01", intendedFraming: "MCU", subject: "tuan",
    note: "Leans forward and presents the phone.",
    start: { beat: 'ep04_b01', at: 'start' },
  },
  {
    id: "S02", sceneId: "scene1",
    beatAnchor: "b01", intendedFraming: "INSERT", subject: "phone",
    note: "Illustration of disputed ball near the touchline.",
    start: { beat: 'ep04_b01', at: 'word', phrase: "Bóng ra ngoài" },
  },
  {
    id: "S03", sceneId: "scene1",
    beatAnchor: "b02", intendedFraming: "MCU", subject: "hung",
    note: "Relaxed teasing, sunflower seeds.",
    start: { beat: 'ep04_b02', at: 'start' },
  },
  {
    id: "S04", sceneId: "scene1",
    beatAnchor: "b03", intendedFraming: "MCU", subject: "minh",
    note: "Indignant response.",
    start: { beat: 'ep04_b03', at: 'start' },
  },
  {
    id: "S05", sceneId: "scene1",
    beatAnchor: "b04", intendedFraming: "MS", subject: "tuan",
    note: "Points at the touchline on the phone.",
    start: { beat: 'ep04_b04', at: 'start' },
  },
  {
    id: "S06", sceneId: "scene1",
    beatAnchor: "b05", intendedFraming: "CU", subject: "minh",
    note: "Emphasizes \"Do góc quay!\".",
    start: { beat: 'ep04_b05', at: 'start' },
  },
  {
    id: "S07", sceneId: "scene1",
    beatAnchor: "b05", intendedFraming: "INSERT", subject: "perspective illustration",
    note: "Illustration of different camera angles.",
    start: { beat: 'ep04_b05', at: 'word', phrase: "Chúng mày có hiểu" },
  },
  {
    id: "S08", sceneId: "scene1",
    beatAnchor: "b06", intendedFraming: "MCU", subject: "luc",
    note: "Natural nod.",
    start: { beat: 'ep04_b06', at: 'start' },
  },
  {
    id: "S09", sceneId: "scene1",
    beatAnchor: "b07", intendedFraming: "MS", subject: "minh",
    note: "Confident football-law lecture.",
    start: { beat: 'ep04_b07', at: 'start' },
  },
  {
    id: "S10", sceneId: "scene1",
    beatAnchor: "b08", intendedFraming: "MCU", subject: "hung",
    note: "Mocking admiration.",
    start: { beat: 'ep04_b08', at: 'start' },
  },
  {
    id: "S11", sceneId: "scene1",
    beatAnchor: "b09", intendedFraming: "MCU", subject: "minh",
    note: "Counterattack toward Hùng.",
    start: { beat: 'ep04_b09', at: 'start' },
  },
  {
    id: "S12", sceneId: "scene1",
    beatAnchor: "pause after b09", intendedFraming: "CU", subject: "minh",
    note: "Prepares for the outburst.",
    start: { beat: 'ep04_b09', at: 'end' },
  },
  {
    id: "S13", sceneId: "scene1",
    beatAnchor: "b10", intendedFraming: "WS", subject: "group",
    note: "Table slap on \"RÕ\".",
    start: { beat: 'ep04_b10', at: 'start' },
    plannedSfx: ["table_slap","cup_rattle"],
  },
  {
    id: "S14", sceneId: "scene1",
    beatAnchor: "pause after b10", intendedFraming: "MS", subject: "chu_bay",
    note: "Startled reaction and scattered seeds.",
    start: { beat: 'ep04_b10', at: 'end' },
    plannedSfx: ["seed_scatter"],
  },
  {
    id: "S15", sceneId: "scene2",
    beatAnchor: "scene transition", intendedFraming: "WS", subject: "group",
    note: "One day later. Minh drinks tea peacefully. On-screen text: \"MỘT NGÀY SAU…\"",
    start: { beat: 'ep04_b10', at: 'end', offsetSec: 1.8 },
  },
  {
    id: "S16", sceneId: "scene2",
    beatAnchor: "b11", intendedFraming: "WS to MS", subject: "tuan",
    note: "Enthusiastic entrance.",
    start: { beat: 'ep04_b11', at: 'start' },
    plannedSfx: ["running_steps"],
  },
  {
    id: "S17", sceneId: "scene2",
    beatAnchor: "b11", intendedFraming: "INSERT", subject: "phone",
    note: "News of the referee admission.",
    start: { beat: 'ep04_b11', at: 'word', phrase: "Howard Webb" },
  },
  {
    id: "S18", sceneId: "scene2",
    beatAnchor: "pause after b11", intendedFraming: "CU", subject: "minh",
    note: "Freezes, glances at the phone, lowers the tea glass.",
    start: { beat: 'ep04_b11', at: 'end' },
    plannedSfx: ["record_scratch","cup_clink"],
  },
  {
    id: "S19", sceneId: "scene2",
    beatAnchor: "b12", intendedFraming: "MCU", subject: "hung",
    note: "Feigns surprise.",
    start: { beat: 'ep04_b12', at: 'start' },
  },
  {
    id: "S20", sceneId: "scene2",
    beatAnchor: "b13", intendedFraming: "MCU", subject: "tuan",
    note: "Mocks Minh's Photoshop argument.",
    start: { beat: 'ep04_b13', at: 'start' },
  },
  {
    id: "S21", sceneId: "scene2",
    beatAnchor: "b14", intendedFraming: "MS", subject: "luc",
    note: "Agrees with Tuấn.",
    start: { beat: 'ep04_b14', at: 'start' },
  },
  {
    id: "S22", sceneId: "scene2",
    beatAnchor: "pause after b14", intendedFraming: "CU", subject: "minh",
    note: "Awkward hesitation, glances, scarf adjustment.",
    start: { beat: 'ep04_b14', at: 'end' },
    plannedSfx: ["awkward_cough"],
  },
  {
    id: "S23", sceneId: "scene2",
    beatAnchor: "b15", intendedFraming: "MCU", subject: "minh",
    note: "Awkward beginning, followed by forced composure.",
    start: { beat: 'ep04_b15', at: 'start' },
  },
  {
    id: "S24", sceneId: "scene2",
    beatAnchor: "pause after b15", intendedFraming: "WS", subject: "group",
    note: "Silent reaction.",
    start: { beat: 'ep04_b15', at: 'end' },
  },
  {
    id: "S25", sceneId: "scene2",
    beatAnchor: "b16", intendedFraming: "MCU", subject: "hung",
    note: "Calm counterattack.",
    start: { beat: 'ep04_b16', at: 'start' },
  },
  {
    id: "S26", sceneId: "scene2",
    beatAnchor: "pause after b16", intendedFraming: "TWO_SHOT", subject: "tuan, minh",
    note: "Tuấn laughs; Minh looks away.",
    start: { beat: 'ep04_b16', at: 'end' },
    plannedSfx: ["tuan_laughter"],
  },
  {
    id: "S27", sceneId: "scene3",
    beatAnchor: "b17", intendedFraming: "MCU", subject: "minh",
    note: "Sudden defensive counterattack.",
    start: { beat: 'ep04_b17', at: 'start' },
  },
  {
    id: "S28", sceneId: "scene3",
    beatAnchor: "b17", intendedFraming: "INSERT", subject: "football illustration",
    note: "Ødegaard incident; year \"2023\".",
    start: { beat: 'ep04_b17', at: 'word', phrase: "năm 2023" },
  },
  {
    id: "S29", sceneId: "scene3",
    beatAnchor: "pause after b17", intendedFraming: "CU", subject: "hung",
    note: "Stops eating sunflower seeds and turns toward Minh.",
    start: { beat: 'ep04_b17', at: 'end' },
  },
  {
    id: "S30", sceneId: "scene3",
    beatAnchor: "b18", intendedFraming: "CU", subject: "hung",
    note: "Asks the year.",
    start: { beat: 'ep04_b18', at: 'start' },
  },
  {
    id: "S31", sceneId: "scene3",
    beatAnchor: "b19", intendedFraming: "MCU", subject: "minh",
    note: "Defiantly states the year.",
    start: { beat: 'ep04_b19', at: 'start' },
  },
  {
    id: "S32", sceneId: "scene3",
    beatAnchor: "pause after b19", intendedFraming: "TWO_SHOT", subject: "hung, minh",
    note: "Silent reaction before Hùng's comeback.",
    start: { beat: 'ep04_b19', at: 'end' },
  },
  {
    id: "S33", sceneId: "scene3",
    beatAnchor: "b20", intendedFraming: "MCU", subject: "hung",
    note: "Delivers the approved \"cùng cực\" line.",
    start: { beat: 'ep04_b20', at: 'start' },
  },
  {
    id: "S34", sceneId: "scene3",
    beatAnchor: "b21", intendedFraming: "MS", subject: "tuan",
    note: "Mocks Minh for discussing archaeology.",
    start: { beat: 'ep04_b21', at: 'start' },
  },
  {
    id: "S35", sceneId: "scene3",
    beatAnchor: "b21", intendedFraming: "INSERT", subject: "imagination gag",
    note: "Minh as an archaeologist brushing dust off a stone marked \"2023\".",
    start: { beat: 'ep04_b21', at: 'word', phrase: "khảo cổ học" },
    plannedSfx: ["dust_brush"],
  },
  {
    id: "S36", sceneId: "scene3",
    beatAnchor: "b22", intendedFraming: "MCU", subject: "luc",
    note: "Agrees naturally.",
    start: { beat: 'ep04_b22', at: 'start' },
  },
  {
    id: "S37", sceneId: "scene3",
    beatAnchor: "b23", intendedFraming: "MCU to CU", subject: "minh",
    note: "Overly solemn historical declaration.",
    start: { beat: 'ep04_b23', at: 'start' },
  },
  {
    id: "S38", sceneId: "scene3",
    beatAnchor: "b24", intendedFraming: "MCU", subject: "tuan",
    note: "Suddenly agrees enthusiastically.",
    start: { beat: 'ep04_b24', at: 'start' },
  },
  {
    id: "S39", sceneId: "scene3",
    beatAnchor: "b24", intendedFraming: "CU", subject: "tuan",
    note: "Becomes nostalgic about Sir Alex.",
    start: { beat: 'ep04_b24', at: 'word', phrase: "Ngày xưa" },
    plannedSfx: ["nostalgia_sting"],
  },
  {
    id: "S40", sceneId: "scene3",
    beatAnchor: "b25", intendedFraming: "MCU", subject: "hung",
    note: "Interrupts Tuấn.",
    start: { beat: 'ep04_b25', at: 'start' },
  },
  {
    id: "S41", sceneId: "scene3",
    beatAnchor: "pause after b25", intendedFraming: "TWO_SHOT", subject: "minh, tuan",
    note: "Both become speechless.",
    start: { beat: 'ep04_b25', at: 'end' },
    plannedSfx: ["glass_shatter"],
  },
  {
    id: "S42", sceneId: "scene4",
    beatAnchor: "b26", intendedFraming: "MS", subject: "chu_bay",
    note: "Brings the debt notebook to the table.",
    start: { beat: 'ep04_b26', at: 'start' },
  },
  {
    id: "S43", sceneId: "scene4",
    beatAnchor: "pause after b26", intendedFraming: "INSERT", subject: "banknote",
    note: "Minh places a 10,000 VND banknote on the table.",
    start: { beat: 'ep04_b26', at: 'end' },
    plannedSfx: ["paper_rustle"],
  },
  {
    id: "S44", sceneId: "scene4",
    beatAnchor: "b27", intendedFraming: "MCU", subject: "chu_bay",
    note: "Points out the missing payment.",
    start: { beat: 'ep04_b27', at: 'start' },
  },
  {
    id: "S45", sceneId: "scene4",
    beatAnchor: "b28", intendedFraming: "MCU", subject: "minh",
    note: "Quietly asks Chú Bảy to examine it from another angle.",
    start: { beat: 'ep04_b28', at: 'start' },
  },
  {
    id: "S46", sceneId: "scene4",
    beatAnchor: "first third of pause after b28", intendedFraming: "MS", subject: "chu_bay",
    note: "Examines the banknote from the left.",
    start: { beat: 'ep04_b28', at: 'end' },
  },
  {
    id: "S47", sceneId: "scene4",
    beatAnchor: "second third of pause after b28", intendedFraming: "MS", subject: "chu_bay",
    note: "Examines the banknote from the right.",
    start: { beat: 'ep04_b28', at: 'end', offsetSec: 20 / FPS },
  },
  {
    id: "S48", sceneId: "scene4",
    beatAnchor: "final third of pause after b28", intendedFraming: "INSERT", subject: "banknote",
    note: "Top-down view.",
    start: { beat: 'ep04_b28', at: 'end', offsetSec: 40 / FPS },
  },
  {
    id: "S49", sceneId: "scene4",
    beatAnchor: "b29", intendedFraming: "MCU", subject: "chu_bay",
    note: "States that the banknote is still worth 10,000 VND.",
    start: { beat: 'ep04_b29', at: 'start' },
  },
  {
    id: "S50", sceneId: "scene4",
    beatAnchor: "pause after b29", intendedFraming: "CU", subject: "minh",
    note: "Silent, increasingly embarrassed.",
    start: { beat: 'ep04_b29', at: 'end' },
  },
  {
    id: "S51", sceneId: "scene4",
    beatAnchor: "b30", intendedFraming: "MCU", subject: "chu_bay",
    note: "Delivers the deadpan Photoshop punchline.",
    start: { beat: 'ep04_b30', at: 'start' },
  },
  {
    id: "S52", sceneId: "scene4",
    beatAnchor: "pause after b30", intendedFraming: "CU to WS", subject: "group",
    note: "Minh freezes; Hùng and Tuấn laugh.",
    start: { beat: 'ep04_b30', at: 'end' },
    plannedSfx: ["hung_laughter","tuan_laughter"],
  },
  {
    id: "S53", sceneId: "scene4",
    beatAnchor: "b31", intendedFraming: "MCU", subject: "luc",
    note: "Final natural nod.",
    start: { beat: 'ep04_b31', at: 'start' },
  },
  {
    id: "S54", sceneId: "scene4",
    beatAnchor: "pause after b31", intendedFraming: "WS", subject: "group",
    note: "Final freeze-frame and title.",
    start: { beat: 'ep04_b31', at: 'end' },
    plannedSfx: ["ending_sting"],
  },
];
