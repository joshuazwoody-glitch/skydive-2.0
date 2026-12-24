export type ActionProposal =
  | { kind: "click"; display_index: number; x: number; y: number; reason: string }
  | { kind: "type_text"; display_index: number; text: string; reason: string }
  | { kind: "scroll"; display_index: number; delta: number; reason: string };

export interface ScreenFrame {
  display_index: number;
  display_id: number;
  display_x: number;
  display_y: number;
  is_primary: boolean;
  scale_factor: number;
  width: number;
  height: number;
  data_url: string;
  captured_at_ms: number;
}

export interface DisplaySummary {
  index: number;
  display_id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  scale_factor: number;
  is_primary: boolean;
}

export interface AccessibilityNode {
  control_type: string;
  name: string | null;
  automation_id: string | null;
  enabled: boolean;
  keyboard_focusable: boolean;
  is_password: boolean;
  offscreen: boolean;
  depth: number;
  bounds: { left: number; top: number; right: number; bottom: number } | null;
}

export interface AccessibilitySnapshot {
  window_title: string;
  nodes: AccessibilityNode[];
  truncated: boolean;
  captured_at_ms: number;
}

export interface PendingProposal {
  proposal_id: string;
  action: ActionProposal;
}

export interface PlanResponse {
  status: "action" | "done";
  proposal?: PendingProposal;
  summary?: string;
  screen: ScreenFrame;
  route: string;
  model: string;
}

export interface AuditEntry {
  timestamp_ms: number;
  action: string;
  detail: string;
  outcome: "success" | "blocked" | "stopped" | "error";
}

export interface ActionExecution {
  entry: AuditEntry;
  screen: ScreenFrame;
}

export interface AppStatus {
  app_name: string;
  version: string;
  platform: string;
  local_only: boolean;
  approval_required: boolean;
  native_desktop_control: boolean;
  persistent_memory: boolean;
  offline_voice: boolean;
}

export interface MemoryEntry {
  id: string;
  created_at_ms: number;
  content: string;
}

export interface VoiceModelStatus {
  installed: boolean;
  path: string;
  size_bytes: number;
  expected_size_note: string;
}
