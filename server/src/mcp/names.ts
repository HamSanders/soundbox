/**
 * MCP tool names. Tools are `mirli.*`; the `soundbox.*` names they had before
 * the rename still work when called, so agent configs, saved prompts and
 * skills written against the old prefix keep running. Only the new names are
 * listed, so a client never sees every tool twice.
 */

export const TOOL_PREFIX = "mirli.";
export const LEGACY_TOOL_PREFIX = "soundbox.";

/** `soundbox.generate` → `mirli.generate`; anything else unchanged. */
export function canonicalToolName(name: string): string {
  return name.startsWith(LEGACY_TOOL_PREFIX) ? TOOL_PREFIX + name.slice(LEGACY_TOOL_PREFIX.length) : name;
}

/** Matches a tool name under either prefix. */
export const TOOL_NAME_RE = /^(mirli|soundbox)\.[a-z_]+$/;

/**
 * Make every registered `mirli.x` tool answer to `soundbox.x` too.
 *
 * The SDK's tools/call handler looks a tool up by name in `_registeredTools`
 * and tools/list walks it with `Object.entries`. A non-enumerable property is
 * found by the first and skipped by the second, so the old name is callable
 * and unlisted. test/mcpLegacyNames.test.ts guards this against SDK changes.
 */
export function aliasLegacyToolNames(mcp: object): void {
  const tools = (mcp as { _registeredTools?: Record<string, unknown> })._registeredTools;
  if (!tools) throw new Error("MCP SDK changed: _registeredTools is missing; legacy soundbox.* names would break");
  for (const name of Object.keys(tools)) {
    if (!name.startsWith(TOOL_PREFIX)) continue;
    const legacy = LEGACY_TOOL_PREFIX + name.slice(TOOL_PREFIX.length);
    if (Object.prototype.hasOwnProperty.call(tools, legacy)) continue;
    Object.defineProperty(tools, legacy, {
      get: () => tools[name],
      enumerable: false,
      configurable: true,
    });
  }
}
