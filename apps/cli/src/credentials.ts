import { stderr, stdin } from "node:process";
import { createInterface } from "node:readline";

// Read just one line. The terminal interface uses raw mode with no echo output.
export async function readCredential(prompt: boolean): Promise<string> {
  if (prompt && !stdin.isTTY)
    throw Error("Use --password-stdin when signing in without a terminal.");
  if (!prompt && stdin.isTTY)
    throw Error("Pipe a credential on standard input or use the password prompt.");
  const input = createInterface({ input: stdin, terminal: prompt, historySize: 0 });
  if (prompt) stderr.write("Hookviz password (hidden)  ");
  try {
    return await new Promise<string>((resolve, reject) => {
      input.once("line", resolve);
      input.once("SIGINT", () => reject(Error("Sign-in cancelled.")));
      input.once("close", () => reject(Error("No credential received.")));
      input.once("error", () => reject(Error("Could not read the credential.")));
    });
  } finally {
    input.close();
    if (prompt) stderr.write("\n");
  }
}
