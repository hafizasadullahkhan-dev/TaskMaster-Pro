import xss from 'xss';

// Recursive function jo har string field ko sanitize karega
const sanitizeObject = (obj) => {
  for (let key in obj) {
    if (typeof obj[key] === 'string') {
      // XSS attacks ko block karein (script tags, etc.)
      obj[key] = xss(obj[key]);
    } else if (typeof obj[key] === 'object' && obj[key] !== null) {
      sanitizeObject(obj[key]);
    }
  }
  return obj;
};

export const xssSanitizer = (req, res, next) => {
  // Sirf body aur params sanitize karein
  // req.query ko touch NA karein (Express 5 mein immutable hai)
  if (req.body) sanitizeObject(req.body);
  if (req.params) sanitizeObject(req.params);
  next();
};