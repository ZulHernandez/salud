import { execFile } from "node:child_process";
import { ROOT } from "./util.mjs";

export function correrBuild() {
	return new Promise((resolve) => {
		execFile(
			process.execPath,
			["scripts/build-drinks-data.mjs"],
			{ cwd: ROOT, timeout: 30000 },
			(error, stdout, stderr) => {
				resolve({ ok: !error, stdout, stderr: stderr || (error ? error.message : "") });
			},
		);
	});
}
