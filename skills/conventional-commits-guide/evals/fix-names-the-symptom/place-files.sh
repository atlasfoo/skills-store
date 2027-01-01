#!/usr/bin/env bash
set -eu
cp -R "$(dirname "$0")/files/." .
git init -q -b main
git config user.name "Dev"
git config user.email "dev@example.com"
git config commit.gpgsign false
c() { git add -A && git commit -q -m "$1"; }
mkdir -p src
cat > src/defaults.js <<'J'
export const DEFAULTS = {
  label: "Alarm",
  volume: 70, // 0 to 100. With 0 the alarm is silent and only vibrates
};
J
c "feat(alarms): add default settings"
cat > src/ring.js <<'J'
import { DEFAULTS } from "./defaults.js";

export function ring(alarm, device) {
  const settings = {
    label: alarm.label || DEFAULTS.label,
    volume: alarm.volume || DEFAULTS.volume,
  };
  device.show(settings.label);
  device.vibrate();
  device.play(settings.volume);
}
J
c "feat(alarms): ring with the settings of each alarm"
cat > src/ring.js <<'J'
import { DEFAULTS } from "./defaults.js";

export function ring(alarm, device) {
  const settings = { ...DEFAULTS, ...alarm };
  device.show(settings.label);
  device.vibrate();
  device.play(settings.volume);
}
J
