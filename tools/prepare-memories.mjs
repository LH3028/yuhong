import { execFileSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";

const sourceDir = process.argv[2];
if (!sourceDir) {
  console.error("Usage: node tools/prepare-memories.mjs <source-photo-directory>");
  process.exit(1);
}

const projectRoot = path.resolve(import.meta.dirname, "..");
const outputDir = path.join(projectRoot, "assets", "memories");
const thumbnailDir = path.join(outputDir, "thumbs");
const supported = new Set([".jpg", ".jpeg", ".png", ".heic", ".heif"]);
// Photos stored sideways need a clockwise rotation before resizing (270 = 90° counterclockwise).
const rotationOverrides = new Map([
  ["DSC02463.JPG", 270],
  ["DSC02921.JPG", 270],
]);

mkdirSync(thumbnailDir, { recursive: true });

for (const directory of [outputDir, thumbnailDir]) {
  for (const name of readdirSync(directory)) {
    if (/^\d{2}\.jpg$/.test(name)) unlinkSync(path.join(directory, name));
  }
}

const files = readdirSync(sourceDir)
  .filter((name) => !name.startsWith(".") && supported.has(path.extname(name).toLowerCase()))
  .filter((name) => statSync(path.join(sourceDir, name)).isFile())
  .sort();

if (files.length === 0) {
  console.error("No supported photos found.");
  process.exit(1);
}

function stripJpegMetadata(filePath) {
  const input = readFileSync(filePath);
  if (input[0] !== 0xff || input[1] !== 0xd8) {
    throw new Error(`Not a JPEG file: ${filePath}`);
  }

  const chunks = [input.subarray(0, 2)];
  let offset = 2;

  while (offset < input.length) {
    if (input[offset] !== 0xff) {
      throw new Error(`Invalid JPEG marker sequence in ${filePath}`);
    }
    const marker = input[offset + 1];

    if (marker === 0xd9 || marker === 0xda) {
      chunks.push(input.subarray(offset));
      break;
    }

    if ((marker >= 0xd0 && marker <= 0xd7) || marker === 0x01) {
      chunks.push(input.subarray(offset, offset + 2));
      offset += 2;
      continue;
    }

    const length = input.readUInt16BE(offset + 2);
    const end = offset + 2 + length;
    const shouldDrop = marker === 0xe1 || marker === 0xed || marker === 0xfe;
    if (!shouldDrop) chunks.push(input.subarray(offset, end));
    offset = end;
  }

  writeFileSync(filePath, Buffer.concat(chunks));
}

function imageFormat(filePath) {
  const output = execFileSync("sips", ["-g", "format", filePath], { encoding: "utf8" });
  const match = /format:\s*(\S+)/i.exec(output);
  return match ? match[1].toLowerCase() : "";
}

function convertWithSips(source, output, maxEdge, quality, rotation = 0) {
  const rotationArguments = rotation ? ["-r", String(rotation)] : [];
  execFileSync(
    "sips",
    [
      ...rotationArguments,
      "-Z",
      String(maxEdge),
      "-s",
      "format",
      "jpeg",
      "-s",
      "formatOptions",
      String(quality),
      source,
      "--out",
      output,
    ],
    { stdio: "ignore" },
  );
  stripJpegMetadata(output);
}

function convertHeicWithQuickLook(source, output, maxEdge, quality) {
  const temporaryDirectory = mkdtempSync(path.join(os.tmpdir(), "birthday-heic-"));
  try {
    execFileSync(
      "qlmanage",
      ["-t", "-s", String(maxEdge), "-o", temporaryDirectory, source],
      { stdio: "ignore" },
    );
    const preview = readdirSync(temporaryDirectory).find((name) => /\.(png|jpe?g)$/i.test(name));
    if (!preview) throw new Error(`Quick Look did not render ${source}`);
    execFileSync(
      "sips",
      [
        "-s",
        "format",
        "jpeg",
        "-s",
        "formatOptions",
        String(quality),
        path.join(temporaryDirectory, preview),
        "--out",
        output,
      ],
      { stdio: "ignore" },
    );
  } finally {
    rmSync(temporaryDirectory, { recursive: true, force: true });
  }
  stripJpegMetadata(output);
}

function convert(source, output, maxEdge, quality) {
  const format = imageFormat(source);
  if (format === "heic" || format === "heif") {
    convertHeicWithQuickLook(source, output, maxEdge, quality);
  } else {
    convertWithSips(source, output, maxEdge, quality, rotationOverrides.get(path.basename(source)) || 0);
  }
}

files.forEach((name, index) => {
  const sequence = String(index + 1).padStart(2, "0");
  const source = path.join(sourceDir, name);
  const large = path.join(outputDir, `${sequence}.jpg`);
  const thumbnail = path.join(thumbnailDir, `${sequence}.jpg`);

  convert(source, large, 1600, 82);
  convertWithSips(large, thumbnail, 360, 76);

  const rotation = rotationOverrides.get(name);
  console.log(
    `${sequence}.jpg ← ${name}${rotation ? ` · rotate ${rotation}°` : ""} · ${(statSync(large).size / 1024).toFixed(0)} KB · thumb ${(statSync(thumbnail).size / 1024).toFixed(0)} KB`,
  );
});

console.log(`Prepared ${files.length} memories in ${outputDir}`);
