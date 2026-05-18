// 纯JS 图像纹理填充修复 平替LaMa 无需onnx模型
export async function inpaintImage(srcCanvas, maskCanvas) {
  const w = srcCanvas.width;
  const h = srcCanvas.height;
  const srcCtx = srcCanvas.getContext('2d');
  const maskCtx = maskCanvas.getContext('2d');

  const srcData = srcCtx.getImageData(0, 0, w, h);
  const maskData = maskCtx.getImageData(0, 0, w, h);
  const resultData = structuredClone(srcData);

  // 采样半径
  const radius = 15;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      // 白色遮罩区域需要修复
      if (maskData.data[idx] > 200) {
        let totalR = 0, totalG = 0, totalB = 0;
        let count = 0;

        // 取周边像素均值填充
        for (let dy = -radius; dy <= radius; dy++) {
          for (let dx = -radius; dx <= radius; dx++) {
            const nx = x + dx;
            const ny = y + dy;
            if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
            const nIdx = (ny * w + nx) * 4;
            // 只取非遮罩区域像素
            if (maskData.data[nIdx] < 50) {
              totalR += srcData.data[nIdx];
              totalG += srcData.data[nIdx + 1];
              totalB += srcData.data[nIdx + 2];
              count++;
            }
          }
        }

        if (count > 0) {
          resultData.data[idx] = totalR / count;
          resultData.data[idx + 1] = totalG / count;
          resultData.data[idx + 2] = totalB / count;
        }
      }
    }
  }

  const outCanvas = document.createElement('canvas');
  outCanvas.width = w;
  outCanvas.height = h;
  const outCtx = outCanvas.getContext('2d');
  outCtx.putImageData(resultData, 0, 0);
  return outCanvas;
}