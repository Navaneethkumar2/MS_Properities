import test from "node:test";
import assert from "node:assert/strict";
import { nextAgentCode } from "../lib/agent-code.ts";

test("agent codes start at MSA1000 and remain seven characters", () => {
  assert.equal(nextAgentCode([]), "MSA1000");
  assert.equal(nextAgentCode(["MSA1000", "MSA1009"]), "MSA1010");
  assert.equal(nextAgentCode(["legacy", "SD1012", "msa1012"]), "MSA1013");
  assert.equal(nextAgentCode(["MSA0999", "MSA10000"]), "MSA1000");
});

test("agent code sequence refuses to exceed four numeric digits", () => {
  assert.throws(() => nextAgentCode(["MSA9999"]), /sequence is full/i);
});
