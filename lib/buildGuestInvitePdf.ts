import fs from "fs";
import path from "path";
import { createCanvas, loadImage } from "@napi-rs/canvas";
import { jsPDF } from "jspdf";
import QRCode from "qrcode";
import {
  GUEST_INVITE_PDF_H,
  GUEST_INVITE_PDF_W,
  guestInviteFooter,
  guestInviteHeadline,
  guestInviteInstructionLines,
  guestInviteInstructionTitle,
  guestInviteQrOptions,
} from "./guestInvitePdfShared";

export type GuestInvitePdfInput = {
  brideName: string;
  groomName: string;
  marriageDate: string;
  location: string;
  guestUploadUrl: string;
};

function wrapLines(
  ctx: { measureText: (t: string) => { width: number } },
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width <= maxWidth) {
      line = test;
    } else {
      if (line) {
        lines.push(line);
      }
      line = w;
    }
  }
  if (line) {
    lines.push(line);
  }
  return lines.length ? lines : [""];
}

/** Renders the same 500×800 layout as `PDFTemplate`, then fits it on A4 like `success/page.tsx` (html2canvas + jsPDF). */
export async function buildGuestInvitePdfBuffer(
  input: GuestInvitePdfInput
): Promise<Buffer> {
  const W = GUEST_INVITE_PDF_W;
  const H = GUEST_INVITE_PDF_H;
  /** Match success/page.tsx html2canvas `scale: 2` bitmap size for comparable sharpness. */
  const canvas = createCanvas(W * 2, H * 2);
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D context not available");
  }
  ctx.scale(2, 2);

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#fef3c7");
  bg.addColorStop(0.5, "#fed7aa");
  bg.addColorStop(1, "#fef3c7");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const pad = 15;
  let y = pad + 12;
  const cx = 250;

  const logoCy = y + 75;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, logoCy, 75, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#f59e0b";
  ctx.stroke();
  ctx.clip();
  try {
    const logoPath = path.join(process.cwd(), "public", "weddingLogo.png");
    const logoBuf = fs.readFileSync(logoPath);
    const logo = await loadImage(logoBuf);
    ctx.drawImage(logo, cx - 60, logoCy - 40, 120, 80);
  } catch {
    /* optional asset */
  }
  ctx.restore();

  y += 150 + 16;

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.font = "bold 28px Georgia, serif";
  ctx.fillStyle = "#1f2937";
  ctx.fillText(`${input.brideName} & ${input.groomName}`, cx, y + 24);
  y += 28 + 6 + 16;

  ctx.font = "500 18px Arial, sans-serif";
  ctx.fillStyle = "#374151";
  ctx.fillText(input.marriageDate, cx, y + 16);
  y += 18 + 3;

  if (input.location?.trim()) {
    ctx.font = "14px Arial, sans-serif";
    ctx.fillStyle = "#6b7280";
    const locLines = wrapLines(ctx, input.location.trim(), 430);
    for (const locLine of locLines) {
      ctx.fillText(locLine, cx, y + 12);
      y += 14;
    }
  }

  y += 20;

  const divGrad = ctx.createLinearGradient(cx - 40, y, cx + 40, y);
  divGrad.addColorStop(0, "#f59e0b");
  divGrad.addColorStop(1, "#f97316");
  ctx.fillStyle = divGrad;
  ctx.fillRect(cx - 40, y, 80, 2);
  y += 2 + 20;

  ctx.font = "600 16px Arial, sans-serif";
  ctx.fillStyle = "#1f2937";
  ctx.fillText(guestInviteHeadline, cx, y + 14);
  y += 16 + 10;

  const outerX = cx - 86;
  const outerY = y;
  const outerSize = 172;

  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.1)";
  ctx.shadowBlur = 8;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.roundRect(outerX, outerY, outerSize, outerSize, 12);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(outerX, outerY, outerSize, outerSize, 12);
  ctx.stroke();

  const innerX = outerX + 16;
  const innerY = outerY + 16;
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#e5e7eb";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(innerX, innerY, 140, 140, 8);
  ctx.fill();
  ctx.stroke();

  const qrPng = await QRCode.toBuffer(input.guestUploadUrl, {
    ...guestInviteQrOptions,
    type: "png",
  });
  const qrImg = await loadImage(qrPng);
  ctx.drawImage(qrImg, innerX + 5, innerY + 5, 130, 130);

  y += outerSize + 20;

  const instrMaxW = 360;
  const instrX = cx - instrMaxW / 2;
  const instrPad = 14;
  const titleLine = 15;
  const titleBelow = 10;
  const lineH = 11;
  const lineGap = 5;
  const bulletTotalH =
    guestInviteInstructionLines.length * (lineH + lineGap) - lineGap;
  const instrH = instrPad * 2 + titleLine + titleBelow + bulletTotalH;

  ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
  ctx.strokeStyle = "rgba(245, 158, 11, 0.6)";
  ctx.lineWidth = 1;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.1)";
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 2;
  ctx.beginPath();
  ctx.roundRect(instrX, y, instrMaxW, instrH, 8);
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.roundRect(instrX, y, instrMaxW, instrH, 8);
  ctx.stroke();

  let iy = y + instrPad;
  ctx.font = "600 15px Arial, sans-serif";
  ctx.fillStyle = "#1f2937";
  ctx.fillText(guestInviteInstructionTitle, cx, iy + 12);
  iy += titleLine + titleBelow;

  ctx.textAlign = "left";
  ctx.font = "11px Arial, sans-serif";
  ctx.fillStyle = "#374151";
  const textLeft = instrX + instrPad;
  for (const line of guestInviteInstructionLines) {
    ctx.fillText(line, textLeft, iy + 10);
    iy += lineH + lineGap;
  }

  ctx.textAlign = "center";
  ctx.font = "11px Arial, sans-serif";
  ctx.fillStyle = "#6b7280";
  ctx.fillText(guestInviteFooter, cx, H - pad - 4);

  const pngBuf = canvas.toBuffer("image/png");
  const dataUrl = `data:image/png;base64,${pngBuf.toString("base64")}`;

  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 10;
  const maxWidth = pageWidth - 2 * margin;
  const maxHeight = pageHeight - 2 * margin;
  let imgWidth = maxWidth;
  let imgHeight = (H * imgWidth) / W;
  let finalWidth = imgWidth;
  let finalHeight = imgHeight;
  if (imgHeight > maxHeight) {
    finalHeight = maxHeight;
    finalWidth = (W * finalHeight) / H;
  }
  const px = (pageWidth - finalWidth) / 2;
  const py = (pageHeight - finalHeight) / 2;
  pdf.addImage(dataUrl, "PNG", px, py, finalWidth, finalHeight);

  return Buffer.from(pdf.output("arraybuffer"));
}
