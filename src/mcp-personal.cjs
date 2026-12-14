#!/usr/bin/env node
'use strict';
// Minimal five-tool profile (protocol.cjs PERSONAL_TOOLS): less agent context overhead; discovery remains available via CLI.
process.env.GUEST_BRIDGE_PERSONAL='1';
require('./mcp.cjs');
