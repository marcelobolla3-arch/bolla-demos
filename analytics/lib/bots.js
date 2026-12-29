const BOT = /bot|crawl|spider|slurp|facebookexternalhit|facebot|whatsapp|linkedinbot|slackbot|twitterbot|telegrambot|googlebot|bingbot|yandex|baidu|duckduck|preview|headless|phantom|selenium|puppeteer|playwright|vercel-screenshot|pingdom|monitor|curl\/|wget\/|python-requests|go-http-client|scrapy/i;

export function isBotUa(ua) {
  const value = String(ua || "");
  if (!value) return true;
  return BOT.test(value);
}

export function parseUa(ua) {
  const value = String(ua || "");
  const mobile = /Mobi|Android|iPhone|iPod/i.test(value) && !/iPad|Tablet/i.test(value);
  const tablet = /iPad|Tablet|Android(?!.*Mobi)/i.test(value);
  const device = tablet ? "tablet" : mobile ? "mobile" : "desktop";
  let os = "otro";
  if (/iPhone|iPad|iPod/i.test(value)) os = "iOS";
  else if (/Android/i.test(value)) os = "Android";
  else if (/Mac OS X|Macintosh/i.test(value)) os = "macOS";
  else if (/Windows/i.test(value)) os = "Windows";
  else if (/Linux/i.test(value)) os = "Linux";
  let browser = "otro";
  if (/Edg\//i.test(value)) browser = "Edge";
  else if (/OPR\/|Opera/i.test(value)) browser = "Opera";
  else if (/Chrome\//i.test(value) && !/Edg\//i.test(value)) browser = "Chrome";
  else if (/Safari\//i.test(value) && !/Chrome\//i.test(value)) browser = "Safari";
  else if (/Firefox\//i.test(value)) browser = "Firefox";
  return { device, os, browser };
}
