const AGENT_CODE_PATTERN = /^MSA(\d{4})$/;
const FIRST_AGENT_NUMBER = 1000;
const LAST_AGENT_NUMBER = 9999;

export function nextAgentCode(codes: string[]) {
  const highest = codes.reduce((current, code) => {
    const match = AGENT_CODE_PATTERN.exec(code.toUpperCase());
    if (!match) return current;
    const value = Number(match[1]);
    return value >= FIRST_AGENT_NUMBER && value <= LAST_AGENT_NUMBER
      ? Math.max(current, value)
      : current;
  }, FIRST_AGENT_NUMBER - 1);

  if (highest >= LAST_AGENT_NUMBER) {
    throw new Error("The MSA agent-code sequence is full.");
  }
  return `MSA${String(highest + 1).padStart(4, "0")}`;
}
