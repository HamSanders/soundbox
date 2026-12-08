#!/usr/bin/env node
/**
 * The old name for `mirli-mcp`, kept so MCP client configs written before the
 * rename keep working. Everything goes to stderr: stdout is the MCP protocol.
 */

await import("./mirli-mcp.js");
