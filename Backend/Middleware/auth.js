import { verifyToken } from "../Utils/jwt.js";
export function requireAuth(req, res, next) {
  try {
    console.log("Request Headers:", req.headers); // Add this line
    const auth = req.headers.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
    console.log("Token received in requireAuth:", token);
    if (!token) return res.status(401).json({ error: 'No token' });

    const decoded = verifyToken(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, role }
    console.log("Decoded JWT:", decoded);
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

