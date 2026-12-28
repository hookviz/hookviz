#!/usr/bin/env node
import { runHookvizCli } from "./cli-runner.service.js";

const exitCode = await runHookvizCli(process.argv.slice(2));
process.exitCode = exitCode;
