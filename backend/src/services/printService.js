// services/printService.js
const escpos = require('escpos');
const { createCanvas, registerFont } = require('canvas');
const fs = require('fs');
const path = require('path');

let USB;
try {
  // prefer escpos-usb if available
  USB = require('escpos-usb');
} catch (e) {
  // some escpos packages expose USB on escpos.USB
  USB = null;
}

const FONT_PATH = path.join(__dirname, '..', 'fonts', 'NotoSansTelugu-Regular.ttf');
if (fs.existsSync(FONT_PATH)) {
  try {
    registerFont(FONT_PATH, { family: 'NotoTelugu' });
    console.log('Registered Telugu font:', FONT_PATH);
  } catch (e) {
    console.warn('Failed to register font:', e.message);
  }
}

// Helper: render token to PNG buffer (suitable for 58mm thermal: 384px wide)
function renderTokenImage({ token, name, mobile, percent, language }) {
  const width = 384;
  const padding = 12;
  const lineHeight = 30;
  const canvasHeight = padding * 2 + lineHeight * 6;
  const canvas = createCanvas(width, canvasHeight);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, canvasHeight);

  const isTelugu = language && language.toLowerCase().startsWith('tel');
  const fontFamily = isTelugu ? 'NotoTelugu' : 'Arial';

  ctx.fillStyle = '#000';
  ctx.textBaseline = 'top';

  let y = padding;
  ctx.font = `bold 32px "${fontFamily}"`;
  ctx.fillText(`Token: ${token}`, padding, y);
  y += lineHeight + 4;

  ctx.font = `22px "${fontFamily}"`;
  // simple wrap for name
  const maxWidth = width - padding * 2;
  const words = String(name || '').split(' ');
  let curLine = '';
  for (let i = 0; i < words.length; i++) {
    const test = curLine ? curLine + ' ' + words[i] : words[i];
    if (ctx.measureText(test).width > maxWidth) {
      ctx.fillText(curLine, padding, y);
      curLine = words[i];
      y += lineHeight;
    } else {
      curLine = test;
    }
  }
  if (curLine) {
    ctx.fillText(curLine, padding, y);
    y += lineHeight;
  }

  ctx.fillText(`Mobile: ${mobile}`, padding, y);
  y += lineHeight;

  ctx.font = `bold 24px "${fontFamily}"`;
  ctx.fillText(`Risk: ${percent}%`, padding, y);
  y += lineHeight;

  ctx.font = `14px "${fontFamily}"`;
  ctx.fillText(new Date().toLocaleString(), padding, y);

  return canvas.toBuffer('image/png');
}

async function printImageBuffer(imgBuf) {
  return new Promise((resolve, reject) => {
    // Try multiple device constructors for compatibility
    let device;
    try {
      if (USB) {
        device = new USB(); // escpos-usb
      } else if (escpos.USB) {
        device = new escpos.USB(); // some libs expose it here
      }
    } catch (e) {
      // ignore - we'll try other approaches below
    }

    // If we couldn't create device automatically, user may have set PRINTER_VENDOR/PRODUCT.
    if (!device) {
      const vendorHex = process.env.PRINTER_VENDOR;
      const productHex = process.env.PRINTER_PRODUCT;
      if (vendorHex && productHex) {
        try {
          const vendor = parseInt(vendorHex, 16);
          const product = parseInt(productHex, 16);
          if (USB) device = new USB(vendor, product);
          else if (escpos.USB) device = new escpos.USB(vendor, product);
        } catch (e) {
          return reject(new Error('Invalid PRINTER_VENDOR/PRINTER_PRODUCT env values'));
        }
      }
    }

    if (!device) {
      return reject(new Error('Could not create USB device for printer. Check escpos/escpos-usb installation and env settings.'));
    }

    // Some escpos versions expect new escpos.Printer(device)
    let printer;
    try {
      const adapter = escpos.Adapter ? new escpos.Adapter(device) : device;
      printer = new escpos.Printer(adapter);
    } catch (e) {
      // fallback: try direct Printer with device
      try {
        printer = new escpos.Printer(device);
      } catch (err) {
        return reject(new Error('Printer creation failed: ' + err.message));
      }
    }

    device.open((err) => {
      if (err) return reject(err);

      // Try Image.load if available
      if (escpos.Image && typeof escpos.Image.load === 'function') {
        escpos.Image.load(imgBuf, function(image){
          try {
            printer.align('ct');
            printer.image(image, 's8', function(){
              printer.feed(2);
              printer.cut();
              printer.close();
              resolve();
            });
          } catch (printErr) {
            printer.close();
            reject(printErr);
          }
        });
      } else {
        // Try creating new escpos.Image directly
        try {
          const image = new escpos.Image(imgBuf);
          printer.align('ct');
          printer.image(image, 's8', function(){
            printer.feed(2);
            printer.cut();
            printer.close();
            resolve();
          });
        } catch (e) {
          printer.close();
          reject(new Error('Image print API not available in escpos version. ' + e.message));
        }
      }
    });
  });
}

async function printToken(tokenDoc) {
  try {
    const img = renderTokenImage({
      token: tokenDoc.token,
      name: tokenDoc.name,
      mobile: tokenDoc.mobile,
      percent: tokenDoc.scorePercent,
      language: tokenDoc.language
    });
    await printImageBuffer(img);
    console.log('Printed token:', tokenDoc.token);
  } catch (err) {
    console.error('Print failed:', err.message || err);
    // Reject so caller can log or retry
    throw err;
  }
}

module.exports = { printToken };
