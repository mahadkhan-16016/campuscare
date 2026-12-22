// image.js - makes a phone photo small before it is sent to the server
export function shrinkImage(file, maxSize = 1600) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) return reject(new Error("Please choose an image file"));

    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");
      let width = Math.round(image.width * scale);
      let height = Math.round(image.height * scale);
      let quality = 0.85; // JPEG quality
      let data = "";

      // the server accepts about 700 KB, so a very detailed photo is made a little smaller until it fits
      do {
        canvas.width = width;
        canvas.height = height;
        context.fillStyle = "#fff"; // a transparent PNG gets a white background instead of black
        context.fillRect(0, 0, width, height);
        context.drawImage(image, 0, 0, width, height);
        data = canvas.toDataURL("image/jpeg", quality);
        if (quality > 0.6) quality -= 0.1;
        else {
          width = Math.round(width * 0.85);
          height = Math.round(height * 0.85);
        }
      } while (data.length > 680 * 1024);

      URL.revokeObjectURL(url);
      resolve(data);
    };
    image.onerror = () => reject(new Error("This image could not be read"));
    image.src = url;
  });
}
