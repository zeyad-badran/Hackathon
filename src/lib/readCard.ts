"use client";
/** Reads the card inside the browser. The photo is never uploaded. */
export async function readCard(source: HTMLCanvasElement, onStep?: (share: number) => void) {
  const { createWorker } = await import("tesseract.js");
  let pass = 0;
  const worker = await createWorker(["ara", "eng"], 1, {
    workerPath: "/ocr/worker.min.js", corePath: "/ocr", langPath: "/ocr", workerBlobURL: false,
    logger: (m) => { if (m.status === "recognizing text") onStep?.((pass + m.progress) / 2); },
  });
  try {
    const mixed = (await worker.recognize(source)).data.text;
    // The mixed reading can turn a short Arabic name into Latin letters, so Arabic gets its own pass.
    pass = 1;
    await worker.reinitialize("ara", 1);
    return `${mixed}\n${(await worker.recognize(source)).data.text}`;
  } finally {
    await worker.terminate();
    // Clears the photo from memory.
    source.width = source.height = 0;
  }
}

/** Cuts the middle of the picture to the shape of a card, in grey. */
export function toCanvas(img: CanvasImageSource, w: number, h: number, crop = true) {
  const shape = 1.586;
  const cw = crop ? Math.min(w, h * shape) : w;
  const ch = crop ? cw / shape : h;
  const k = Math.min(2, 1600 / cw);
  const c = document.createElement("canvas");
  c.width = Math.round(cw * k); c.height = Math.round(ch * k);
  const g = c.getContext("2d")!;
  g.filter = "grayscale(1) contrast(1.15)";
  g.drawImage(img, (w - cw) / 2, (h - ch) / 2, cw, ch, 0, 0, c.width, c.height);
  return c;
}

/** A made-up card for the demo. It says "sample" and does not copy the look of a real one. */
export async function sampleCard(name: string) {
  await Promise.all([document.fonts.load('800 60px "Almarai"', "نموذج"), document.fonts.load('800 60px "Almarai"', "A1")]);
  const c = document.createElement("canvas");
  c.width = 1400; c.height = 883;
  const g = c.getContext("2d")!;
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 1400, 883);
  g.fillStyle = "#c6f135"; g.fillRect(0, 0, 1400, 170);
  g.fillStyle = "#231942"; g.textAlign = "right"; g.direction = "rtl";
  g.font = '800 76px "Almarai"'; g.fillText("بطاقة نموذج للتجربة", 1320, 112);
  g.font = '800 60px "Almarai"'; g.fillText("جامعة العلوم التطبيقية الخاصة", 1320, 300);
  g.fillText(`الاسم: ${name}`, 1320, 430);
  g.fillText("الرقم الجامعي:", 1320, 560); g.fillText("صالحة لغاية:", 1320, 690);
  g.textAlign = "left"; g.direction = "ltr";
  g.fillText("202600000", 420, 560); g.fillText("30/09/2027", 420, 690);
  g.font = '800 44px "Almarai"'; g.fillStyle = "#6a3fd1"; g.fillText("SAMPLE - NOT A REAL CARD", 80, 820);
  return c;
}
