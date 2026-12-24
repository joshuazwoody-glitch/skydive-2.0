export type ActionProposal =
  | { kind: "click"; x: number; y: number; reason: string }
  | { kind: "type_text"; text: string; reason: string }
  | { kind: "scroll"; delta: number; reason: string };

export interface ScreenFrame {
  width: number;
  height: number;
  data_url: string;
  captured_at_ms: number;
}

export interface PendingProposal {
  proposal_id: string;
  action: ActionProposal;
}

export type PlanResponse =
  | { status: "action"; proposal: PendingProposal; screen: ScreenFrame }
  | { status: "done"; summary: string; screen: ScreenFrame };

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
}
