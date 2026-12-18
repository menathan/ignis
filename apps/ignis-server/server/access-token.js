const crypto = require("crypto");

// The header the app in front of Ignis adds to every request it passes on.
const ACCESS_TOKEN_HEADER = "x-ignis-access-token";

// Whether a request carries the access secret in its header. With no secret
// set, every request passes, as upstream answers. The comparison takes the same
// time whichever byte differs.
function accessTokenOk(headers, secret) {
  if (!secret) return true;
  const given = headers[ACCESS_TOKEN_HEADER];
  if (typeof given !== "string") return false;
  const a = Buffer.from(given);
  const b = Buffer.from(secret);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// Express middleware that answers 401, with no body, to a request without the
// secret, before any other route reads it.
function accessTokenMiddleware(secret) {
  return (req, res, next) => {
    if (accessTokenOk(req.headers, secret)) return next();
    res.status(401).end();
  };
}

module.exports = { ACCESS_TOKEN_HEADER, accessTokenOk, accessTokenMiddleware };
