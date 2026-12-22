// photo.js - checks that an uploaded photo is really a small image
const MAX_LENGTH = 700 * 1024; // about 500 KB of image

function photoError(photo) {
  if (!photo) return "";
  if (typeof photo !== "string" || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(photo)) {
    return "The photo must be a JPG, PNG or WEBP image";
  }
  if (photo.length > MAX_LENGTH) return "The photo is too large";
  return "";
}

module.exports = { photoError };
